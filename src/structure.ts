import type { Answer, Claim, Source, SourceLink } from "./api"
import { ADVISING_URL, MODE_TITLES } from "./content"
import { placeInDocument } from "./format"

/** Shorter openings, such as "Yes.", stay with the sentence they introduce. */
const SHORTEST_SENTENCE = 12

/**
 * One idea per line, so an answer can be scanned. Each sentence keeps every citation of its claim.
 * Abbreviations such as "p.m." and single letters never end a sentence.
 */
export function splitClaims(claims: Claim[]): Claim[] {
  return claims.flatMap((claim) => sentences(claim.text).map((text) => ({ ...claim, text })))
}

function sentences(text: string): string[] {
  const pieces = text.trim().split(/([\p{Ll}\p{N})”]{2}[.!?])\s+(?=\p{Lu})/u)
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

export type CourseRule = { requirement: Requirement; grade: string | null }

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
  return `A grade of ${letter} or better${transfer ? ", or transfer credit" : ""}${everyCourse ? ", in every course listed" : ""}`
}

function parseRequirement(text: string): Requirement | null {
  const tokens = text.match(/[()[\]]|[A-Za-z]+|\d+|[^\s]/g) ?? []
  let position = 0
  let subject: string | null = null

  function group(): Requirement | null {
    const parts: Requirement[] = []
    let join: "and" | "or" | null = null
    for (;;) {
      const part = term()
      if (!part) return null
      // "A and (B and C)" says the same as "A and B and C".
      parts.push(part)
      const word = tokens[position]?.toLowerCase()
      if (word !== "and" && word !== "or") break
      if (join && join !== word) return null
      join = word
      position += 1
    }
    if (!join) return parts[0] ?? null
    const kind = join
    return { join: kind, of: parts.flatMap((part) => (typeof part !== "string" && part.join === kind ? part.of : part)) }
  }

  function term(): Requirement | null {
    const token = tokens[position] ?? ""
    if (token === "(" || token === "[") {
      position += 1
      const inside = group()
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

/** Show the listing's own rule beside an explanation, regardless of how the model phrases it. */
export function citedCourseRule(claim: Claim, sources: Source[]): { course: string; rule: string } | null {
  if (claim.source_ids.length !== 1 || !/\b(?:prereq|coreq|eligib|requirement|requires|enrollment)/i.test(claim.text)) {
    return null
  }
  const listing = sources.find(({ id }) => id === claim.source_ids[0])
  if (!listing) return null
  const course = /^[A-Z]{2,8} \d{4}\b/.exec(listing.title)?.[0]
  const rule = /^Course Requirements:[ \t]*(.+)$/m.exec(listing.text)?.[1]
  return course && rule ? { course, rule } : null
}

export type CalendarEvent = { name: string; begins: Date; ends: Date; campus: string; sourceId: string }

const EVENT =
  /^Event: (.+) \| Begins: (\d+)\/(\d+)\/(\d{4}) \w+ \| Ends: (\d+)\/(\d+)\/(\d{4}) \w+ \| Campus: (.+)$/gm

const monthAndDay = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", timeZone: "UTC" })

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
    return events.filter(({ begins, ends }) =>
      [begins, ends].some((date) => {
        const pattern = new RegExp(`\\b${monthAndDay.format(date)}\\b(?:,? (\\d{4})\\b)?`, "gi")
        if (![...said.matchAll(pattern)].some(([, year]) => !year || Number(year) === date.getUTCFullYear())) {
          return false
        }
        // Multiple calendar rows may share a date. Don't pick an unrelated one.
        return events.filter((row) => +row.begins === +date || +row.ends === +date).length === 1
      }),
    )
  })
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
