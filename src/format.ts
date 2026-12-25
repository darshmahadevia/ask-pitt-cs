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
  return { heading, location: [title, ...parents].join(" › ") }
}

/** Puts each field of a calendar row, "Event: … | Begins: …", on its own line. */
export function passageText(text: string): string {
  return text.startsWith("Event: ") ? text.replaceAll(" | ", "\n") : text
}

/** Keeps course codes such as "CS 0445" on one line. */
export function keepCourseCodes(text: string): string {
  return text.replace(/\b([A-Z]{2,8}) (\d{4})\b/g, `$1${NO_BREAK_SPACE}$2`)
}

/** Names the destination, including the page when the link opens a PDF at one. */
export function originalLabel(address: string): string {
  const url = new URL(address)
  const host = url.hostname.replace(/^www\./, "")
  if (!url.pathname.toLowerCase().endsWith(".pdf")) return `Read the original on ${host}`
  const page = /page=(\d+)/.exec(url.hash)?.[1]
  return page ? `Open page ${page} of the PDF on ${host}` : `Open the PDF on ${host}`
}
