import type { Source } from "./api"
import { SENTENCE_GAP } from "./structure"

/** Part of a passage, by position. */
export type Span = { start: number; end: number }

/** How much of a claim one sentence has to account for before it is marked as the support. */
const ENOUGH = 0.6
/** How far ahead of the next sentence it has to be. A near tie means the match isn't certain. */
const CLEAR = 0.1

const STOP = new Set(
  `a about after also am an and any are as at be been before being both but by can could cs did do does for from had
  has have if in into is it its may more must of on only or other our should so such than that the their them then
  there these they this those to up was were when where which who will with would yes you your`.split(/\s+/),
)

/**
 * The part of a passage that supports a claim: the sentence that shares most of its words, dates and
 * numbers. An item of a list comes with the line that introduces it. Empty when no sentence clearly
 * stands out, because marking the wrong one is worse than marking none.
 */
export function supportingSpans(claim: string, { title, section, text: passage }: Pick<Source, "title" | "section" | "text">): Span[] {
  const wanted = words(claim)
  // A listing seldom repeats its own course, so naming it says nothing about which line matters.
  for (const [number] of title.matchAll(/\b\d{4}\b/g)) wanted.delete(number)
  if (wanted.size === 0) return []
  const heading = section.split(" › ").at(-1) ?? ""
  const parts = split(passage)
  const scored = parts
    .map((part) => {
      const spans = part.lead ? [part.lead, part] : [part]
      const said = spans.map(({ start, end }) => passage.slice(start, end)).join(" ")
      // Under "Upper-Level Elective Courses", a sentence that says "this requirement" means that one.
      const found = words(/\b(?:this|these)\b/i.test(said) ? `${heading} ${said}` : said)
      return { spans, score: share(wanted, found) }
    })
    .sort((a, b) => b.score - a.score)
  const [best, next] = scored
  if (!best || best.score < ENOUGH || best.score - (next?.score ?? 0) < CLEAR) return []
  return best.spans.map(({ start, end }) => ({ start, end }))
}

/** A number or a "not" settles more than other words do, so each counts twice. */
function share(wanted: Set<string>, found: Set<string>): number {
  let total = 0
  let shared = 0
  for (const word of wanted) {
    const weight = /\d|^not$/.test(word) ? 2 : 1
    total += weight
    if (found.has(word)) shared += weight
  }
  return shared / total
}

const MONTHS = "january february march april may june july august september october november december".split(" ")

/** The telling words of a text, cut short so that "satisfied" meets "satisfy" and "3/19/2027" meets "March 19, 2027". */
function words(text: string): Set<string> {
  const plain = text
    .toLowerCase()
    .replace(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/g, (_, month, day, year) => `${MONTHS[month - 1]} ${day} ${year}`)
    .replace(/\b([ap])\.m\b\.?/g, "$1m")
    .replace(/['’]s\b/g, "")
    .replace(/\b(?:cannot|never|no)\b|n['’]t\b/g, " not ")
    .replace(/\bpreq:/g, "prerequisite ")
    .replace(/\bcreq:/g, "corequisite ")
  const found = plain.match(/\d+(?:[.:]\d+)*|\p{L}+/gu) ?? []
  return new Set(found.filter((word) => !STOP.has(word)).map(root))
}

const root = (word: string) => word.replace(/(?<=\p{L}{3})(?:ing|ed|es|s)$/u, "").replace(/(?<=\p{L}{2})[ey]$/u, "").slice(0, 6)

type Part = Span & { lead?: Span }

/**
 * The sentences of a passage. Pitt's lists put one item on a line, under a line that ends in a colon.
 * A list goes on while its lines end the way its first one does.
 */
function split(passage: string): Part[] {
  const parts: Part[] = []
  let lead: Span | undefined
  let ending: string | undefined
  let start = 0
  for (const line of passage.split("\n")) {
    const own: Part[] = []
    let from = start
    for (const piece of line.split(SENTENCE_GAP)) {
      const at = passage.indexOf(piece, from)
      from = at + piece.length
      if (piece.trim()) own.push({ start: at, end: from })
    }
    const last = own.at(-1)
    const mark = /[.:;?]?\s*$/.exec(line)?.[0].trim()
    if (mark === ":" && last) {
      lead = { start: last.start, end: last.end }
      ending = undefined
    } else if (lead) {
      ending ??= mark
      if (own.length === 1 && (mark === ending || ending === ";")) own[0]!.lead = lead
      else lead = undefined
    }
    parts.push(...own)
    start += line.length + 1
  }
  return parts
}
