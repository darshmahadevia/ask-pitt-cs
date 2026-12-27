import type { Answer, Claim, Source, SourceLink } from "./api"
import { ADVISING_URL, MODE_TITLES } from "./content"
import { placeInDocument } from "./format"

/** Shorter openings, such as "Yes.", stay with the sentence they introduce. */
const SHORTEST_SENTENCE = 12

/**
 * One idea per line, so an answer can be scanned. Each sentence keeps every citation of its claim.
 * Abbreviations such as "p.m." and "Prof.", and single letters, never end a sentence.
 */
export function splitClaims(claims: Claim[]): Claim[] {
  return claims.flatMap((claim) => sentences(claim.text).map((text) => ({ ...claim, text })))
}

function sentences(text: string): string[] {
  const pieces = text.trim().split(/([\p{Ll}\p{N})”]{2}(?:[!?]|(?<!\b(?:[Pp]rof|Dept|Mrs|approx|etc|vs))\.))\s+(?=\p{Lu})/u)
  const found: string[] = []
  let opening = ""
  // The split alternates between the body of a sentence and the few characters that end it.
  for (let index = 0; index < pieces.length; index += 2) {
    const sentence = `${opening}${pieces[index]}${pieces[index + 1] ?? ""}`
    if (sentence.length < SHORTEST_SENTENCE && index + 2 < pieces.length) {
      opening = `${sentence} `
      continue
    }
    opening = ""
    found.push(sentence)
  }
  return found
}

/** A course, or courses joined by "and" or "or". */
export type Requirement = string | { join: "and" | "or"; of: Requirement[] }

type CourseRule = { requirement: Requirement; grade: string | null }

const GRADE =
  /[\s;,(]*(?:with a )?min(?:imum)? grade(?: of)?:? *'?([A-D])'?( or transfer)?((?: credit)? for all [a-z ]+)?[\s).]*$/i

/**
 * Reads a published prerequisite such as "(CS 0441 or CS 0406) and CS 1502; (MIN GRADE 'C')".
 * Returns null for anything it can't read with certainty, including "and" beside "or" without
 * parentheses, so the published wording is shown instead of a guess.
 */
export function parseCourseRule(text: string): CourseRule | null {
  const grade = GRADE.exec(text)
  const body = (grade ? text.slice(0, grade.index) : text).replace(/^\s*PREQ:/, "")
  const requirement = parseRequirement(body)
  return requirement ? { requirement, grade: grade ? describeGrade(grade) : null } : null
}

function describeGrade([, letter, transfer, everyCourse]: RegExpExecArray): string {
  return `A grade of ${letter?.toUpperCase()} or better${transfer ? ", or transfer credit" : ""}${everyCourse ? ", in every course listed" : ""}`
}

function parseRequirement(text: string): Requirement | null {
  const tokens = text.match(/[()[\]]|[A-Za-z]+|\d+|\S/g) ?? []
  let position = 0
  let subject: string | null = null

  function group(): Requirement | null {
    const parts: Requirement[] = []
    let join: "and" | "or" | null = null
    for (;;) {
      const part = term()
      if (!part) return null
      parts.push(part)
      const word = tokens[position]?.toLowerCase()
      if (word !== "and" && word !== "or") break
      if (join && join !== word) return null
      join = word
      position += 1
    }
    if (!join) return parts[0] ?? null
    const kind = join
    // "A and (B and C)" says the same as "A and B and C".
    return { join: kind, of: parts.flatMap((part) => (typeof part !== "string" && part.join === kind ? part.of : part)) }
  }

  function term(): Requirement | null {
    const token = tokens[position] ?? ""
    if (token === "(" || token === "[") {
      position += 1
      const outer = subject
      const inside = group()
      // In "(CS 0441 or MATH 0220) and 0445", the last number has no certain subject.
      subject = outer
      if (tokens[position] !== (token === "(" ? ")" : "]")) return null
      position += 1
      return inside
    }
    if (/^[A-Z]{2,8}$/.test(token)) {
      subject = token
      position += 1
    }
    // A bare number, as in "STAT 1000 or 1100", belongs to the subject before it.
    const number = tokens[position] ?? ""
    if (!subject || !/^\d{4}$/.test(number)) return null
    position += 1
    return `${subject} ${number}`
  }

  const requirement = group()
  return position === tokens.length ? requirement : null
}

/** "CS 441" and "CS 0441" are both 0441. */
const courseNumbers = (text: string) =>
  (text.match(/\b\d{4}\b|(?<=[A-Z]{2}[ -]?)\d{3}\b/g) ?? []).map((number) => number.padStart(4, "0"))

type PublishedRule = { course: string; rule: string; sourceId: string }

/** The rule of each cited listing whose requirements the answer talks about, by keyword or by course. */
export function citedCourseRules(claims: Claim[], sources: Source[]): PublishedRule[] {
  return sources.flatMap(({ id, title, text }) => {
    const course = /^[A-Z]{2,8} \d{4}\b/.exec(title)?.[0]
    const rule = /^Course Requirements:[ \t]*(.+)$/m.exec(text)?.[1]
    if (!course || !rule) return []
    const listed = courseNumbers(rule)
    const explained = claims.some(
      (claim) =>
        claim.source_ids.includes(id) &&
        (/\b(?:prereq|coreq|eligib|requirement|requires|enrollment)/i.test(claim.text) ||
          courseNumbers(claim.text).some((number) => listed.includes(number))),
    )
    return explained ? [{ course, rule, sourceId: id }] : []
  })
}

export type CalendarEvent = { name: string; begins: Date; ends: Date; campus: string; sourceId: string }

const EVENT =
  /^Event: (.+) \| Begins: (\d+)\/(\d+)\/(\d{4}) \w+ \| Ends: (\d+)\/(\d+)\/(\d{4}) \w+ \| Campus: (.+)$/gm

const monthName = new Intl.DateTimeFormat("en-US", { month: "long", timeZone: "UTC" })

/** "March 19, 2027", "Mar. 19", "19th of March 2027", "03/19/27" or "2027-03-19", capturing any year. */
function written(date: Date): RegExp {
  const name = monthName.format(date)
  const month = `(?:${name}|${name.slice(0, 3)}\\.?${name === "September" ? "|Sept\\.?" : ""})`
  const day = `${date.getUTCDate()}(?:st|nd|rd|th)?`
  const forms = [
    `${month} ${day}`,
    `${day} (?:of )?${month}`,
    `0?${date.getUTCMonth() + 1}/0?${date.getUTCDate()}`,
    date.toISOString().slice(0, 10),
  ].join("|")
  return new RegExp(`(?<![\\d/])(?:${forms})(?!\\d)(?:(?:,? |/)(\\d{4}|(?<=/)\\d\\d)\\b)?`, "gi")
}

/** The rows of Pitt's academic calendar that a passage holds. */
export function calendarEvents({ id, text }: Source): CalendarEvent[] {
  return [...text.matchAll(EVENT)].map((row) => {
    const [, name = "", m1, d1, y1, m2, d2, y2, campus = ""] = row
    const begins = new Date(Date.UTC(Number(y1), Number(m1) - 1, Number(d1)))
    const ends = new Date(Date.UTC(Number(y2), Number(m2) - 1, Number(d2)))
    return { name, begins, ends, campus, sourceId: id }
  })
}

/** Calendar rows whose date the answer mentions. The rest of a cited page would only distract. */
export function mentionedEvents(claims: Claim[], sources: Source[]): CalendarEvent[] {
  return sources.flatMap((source) => {
    const said = claims
      .filter((claim) => claim.source_ids.includes(source.id))
      .map((claim) => claim.text.replace(/\s+/g, " "))
      .join(" ")
    const events = calendarEvents(source)
    // Multiple calendar rows may share a date. Don't pick an unrelated one.
    const isShared = (date: Date) => events.filter((row) => +row.begins === +date || +row.ends === +date).length > 1
    return events.filter(({ begins, ends }) => [begins, ends].some((date) => mentions(said, date) && !isShared(date)))
  })
}

/** Whether a text gives a date with its own year, or with none. */
function mentions(text: string, date: Date): boolean {
  const years = [...text.matchAll(written(date))].map(([, year]) => year)
  return years.some((year) => !year || Number(year) % 100 === date.getUTCFullYear() % 100)
}

/**
 * The deadlines that can stand out without a written answer, and the questions each one settles.
 * Other events are left to the passages, because a date for the wrong event is worse than none.
 */
const DEADLINES: { event: RegExp; asked: RegExp; not: RegExp }[] = [
  {
    event: /monitored withdrawal/i,
    asked: /\bwithdr[ae]w/i,
    // Leaving every class is a resignation, which has its own rules.
    not: /\b(?:all|every|everything|entire|completely)\b|\bfrom (?:the |this |my )?(?:term|semester|school|pitt|university)\b/i,
  },
  // "Time conflict" is about overlapping classes.
  { event: /final exam conflict/i, asked: /\b(?:exam|final)s?\b.*\bconflict|\bconflict.*\b(?:exam|final)s?\b/i, not: /\btime\b/i },
]

/** The calendar passage for the deadline and term a question names, when it is one of the two closest matches. */
export function datedSource(question: string, sources: Source[]): Source | undefined {
  const asked = DEADLINES.filter((deadline) => deadline.asked.test(question) && !deadline.not.test(question))
  return sources.slice(0, 2).find(
    (source) =>
      source.period &&
      question.toLowerCase().includes(source.period.toLowerCase()) &&
      calendarEvents(source).some(({ name }) => asked.some(({ event }) => event.test(name))),
  )
}

const MOST_LINKS = 2
const SOMETHING_TO_DO = /\b(form|forms|schedule|request|declaration|appointment|handshake)\b/i

/** Where the cited pages send a student next, with anything to fill in or book first. */
export function usefulLinks(sources: Source[]): SourceLink[] {
  const unique = new Map(sources.flatMap((source) => source.links).map((link) => [link.url, link]))
  const links = [...unique.values()]
  const isAction = (link: SourceLink) => SOMETHING_TO_DO.test(link.label)
  return [...links.filter(isAction), ...links.filter((link) => !isAction(link))].slice(0, MOST_LINKS)
}

/** The answer as plain text, with a link for each source, for an email or a note to an advisor. */
export function plainText(question: string, { mode, claims, sources }: Answer): string {
  const cite = ({ source_ids }: Claim) =>
    sources.flatMap(({ id }, index) => (source_ids.includes(id) ? `[${index + 1}]` : [])).join("")
  return [
    question,
    ...(mode === "partial" || mode === "conflict"
      ? [`${MODE_TITLES[mode]}. Confirm with SCI advising before relying on this answer. ${ADVISING_URL}`]
      : []),
    splitClaims(claims)
      .map((claim) => `${claim.text} ${cite(claim)}`.trim())
      .join("\n"),
    sources
      .map((source, index) => `[${index + 1}] ${placeInDocument(source).heading}, ${source.title}\n${source.url}`)
      .join("\n"),
  ].join("\n\n")
}
