import type { Source } from "./api"

const checkedDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
})

const NO_BREAK_SPACE = "\u00a0"

/** "2026–27 catalog, checked Dec 24, 2026", or "Undated, checked on Dec 24, 2026". */
export function provenance({ period, checked }: Pick<Source, "period" | "checked">): string {
  const date = new Date(`${checked}T00:00:00Z`)
  const day = Number.isNaN(date.getTime()) ? checked : checkedDate.format(date)
  return period ? `${period}, checked ${day}` : `Undated, checked on ${day}`
}

/**
 * Splits a breadcrumb such as "Required Courses › Capstone Course" so the heading that holds the
 * passage leads, and its parents join the document title.
 */
export function placeInDocument({ title, section }: Pick<Source, "title" | "section">) {
  const parents = section.split(" › ")
  const heading = parents.pop() ?? section
  // A course listing is titled by its course, and filed under the course code again.
  if (/^[A-Z]{2,8} \d{4}$/.test(heading) && title.startsWith(`${heading} `)) return { heading: calmTitle(title), location: parents.join(" › ") }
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

/** Puts each field of a calendar row, "Event: … | Begins: …", on its own line. */
export function passageText(text: string): string {
  return text.startsWith("Event: ") ? text.replaceAll(" | ", "\n") : text
}

/** Keeps course codes such as "CS 0445", and times such as "5:00 p.m.", on one line. */
export function keepTogether(text: string): string {
  return text
    .replace(/\b([A-Z]{2,8}) (\d{4})\b/g, `$1${NO_BREAK_SPACE}$2`)
    .replace(/(\d) ([ap]\.?m\b)/gi, `$1${NO_BREAK_SPACE}$2`)
}

/** The model writes dates with narrow spaces, which nearly close up in this typeface. */
export function widenSpaces(text: string): string {
  return text.replaceAll("\u202f", NO_BREAK_SPACE)
}

/** Names the destination, including the page when the link opens a PDF at one. */
export function originalLabel(address: string): string {
  const url = new URL(address)
  const host = url.hostname.replace(/^www\./, "")
  if (!url.pathname.toLowerCase().endsWith(".pdf")) return `Read the original on ${host}`
  const page = /page=(\d+)/.exec(url.hash)?.[1]
  return page ? `Open page ${page} of the PDF on ${host}` : `Open the PDF on ${host}`
}
