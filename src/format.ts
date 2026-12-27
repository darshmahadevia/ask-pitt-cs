import type { Source } from "./api"

const checkedDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
})

const NO_BREAK_SPACE = "\u00a0"

/** "2026–27 catalog, checked Dec 24, 2026", or "Checked Dec 24, 2026". */
export function provenance({ period, checked }: Pick<Source, "period" | "checked">): string {
  const day = checkedDate.format(new Date(checked)).replaceAll(" ", NO_BREAK_SPACE)
  return period ? `${period}, checked ${day}` : `Checked ${day}`
}

/**
 * Splits a breadcrumb such as "Required Courses › Capstone Course" so the heading that holds the
 * passage leads, and its parents join the document title.
 */
export function placeInDocument({ title, section }: Pick<Source, "title" | "section">) {
  const parents = section.split(" › ")
  const heading = parents.pop() ?? section
  // A course listing is titled by its course, and filed under the course code again.
  if (/^[A-Z]{2,8} \d{4}$/.test(heading) && title.startsWith(`${heading} `)) {
    return { heading: calmTitle(title), location: parents.join(" › ") }
  }
  return { heading, location: [title, ...parents].join(" › ") }
}

const MINOR_WORDS = new Set(["a", "and", "for", "in", "of", "on", "the", "to", "with"])

/** "CS 1541 INTRODUCTION TO…" becomes "CS 1541 Introduction to…". Subject codes stay as they are. */
export function calmTitle(title: string): string {
  return title.replace(/\b[A-Z]+\b(?! \d{4})/g, (word, start: number) => {
    const lower = word.toLowerCase()
    if (word === "CS") return word
    return start > 0 && MINOR_WORDS.has(lower) ? lower : word[0] + lower.slice(1)
  })
}

/**
 * Puts each field of a calendar row, "Event: … | Begins: …", on its own line, with a gap between events.
 * Part of a passage is laid out like the whole.
 */
export function passageText(text: string, whole = text): string {
  return whole.startsWith("Event: ") ? text.replaceAll("\n", "\n\n").replaceAll(" | ", "\n") : text
}

const MONTH_DAY =
  /\b(January|February|March|April|May|June|July|August|September|October|November|December) (\d{1,2})\b/g

/** Keeps course codes such as "CS 0445", days such as "March 19" and times such as "5:00 p.m." on one line. */
export function keepTogether(text: string): string {
  return text
    .replace(/\b([A-Z]{2,8}) (\d{4})\b/g, `$1${NO_BREAK_SPACE}$2`)
    .replace(MONTH_DAY, `$1${NO_BREAK_SPACE}$2`)
    .replace(/(\d) ([ap]\.?m\b)/gi, `$1${NO_BREAK_SPACE}$2`)
}

/** The site a link opens. */
export const siteOf = (address: string) => new URL(address).hostname.replace(/^www\./, "")

/** Says when a link opens a PDF, and the page when it opens at one. */
export function pdfPage(address: string): string | null {
  const { pathname, hash } = new URL(address)
  if (!pathname.toLowerCase().endsWith(".pdf")) return null
  const page = /page=(\d+)/.exec(hash)?.[1]
  return page ? `PDF page ${page}` : "PDF"
}
