import { readFileSync } from "node:fs"
import { expect, test } from "vitest"
import type { Source } from "./api"
import { supportingSpans } from "./evidence"

const pages: Source[] = ["policies", "courses"].flatMap((name) => JSON.parse(readFileSync(`data/${name}.json`, "utf8")))

/** The words marked in a stored passage. */
function marked(claim: string, id: string): string[] {
  const page = pages.find((candidate) => candidate.id === id)!
  return supportingSpans(claim, page).map(({ start, end }) => page.text.slice(start, end))
}

test.each([
  ["The Spring 2027 deadline is March 19, 2027.", "calendar-spring-2027-monitored-withdrawal", /^Event: .*Begins: 3\/19\/2027/],
  ["A W does not affect your GPA.", "registrar-monitored-withdrawal", /^A “W” does not earn credits/],
  ["Offers received after June 1 are reviewed case by case.", "internship-cs1900-deadlines", /6\/1 will be reviewed/],
  // The sentence says "this requirement", which only the heading names.
  ["Internships cannot count toward your upper-level CS electives.", "cs-major-upper-level-electives", /^Internships, directed studies/],
  // The other sentence shares the number, but this one holds the rule.
  ["Internships cannot be used to satisfy the requirement for upper-level electives (1500 level or higher).", "cs-major-upper-level-electives", /^Internships, directed studies/],
  ["CS 1660 requires CS 0449 as a prerequisite.", "cs-1660", /^Course Requirements: PREQ: CS 0449/],
])("%s is marked in its passage", (claim, id, sentence) => {
  const [only, ...rest] = marked(claim, id)
  expect(only).toMatch(sentence)
  expect(rest).toEqual([])
})

test.each([
  [
    "An approved three-credit academic internship can satisfy your CS capstone.",
    "cs-major-capstone",
    ["The capstone experience may be satisfied through:", "Completion of an approved three-credit academic internship"],
  ],
  [
    "You won't be enrolled from the waitlist if you are still enrolled in another section of that class.",
    "waitlist-passed-over",
    [expect.stringMatching(/if any of the following occur:$/), "Student is still enrolled in another section of that class."],
  ],
])("an item of a list is marked with the line that introduces it: %s", (claim, id, parts) => {
  expect(marked(claim, id)).toEqual(parts)
})

test("a sentence after a list isn't one of its items", () => {
  expect(marked("A capstone course can't be used in place of an upper-level elective.", "cs-major-capstone")).toEqual([
    expect.stringMatching(/^Students are allowed/),
  ])
})

test.each([
  ["The passages do not provide instructions to write a CS 445 project for you.", "cs-0445"],
  ["Peer tutoring is free and open to walk-ins every weekday.", "success-cs-peer-tutoring"],
  ["Yes.", "cs-major-capstone"],
])("nothing is marked when no sentence clearly matches: %s", (claim, id) => {
  expect(marked(claim, id)).toEqual([])
})

test("every sentence of every passage is found where it is", () => {
  for (const { title, section, text } of pages) {
    for (const line of text.split("\n")) {
      for (const { start, end } of supportingSpans(line, { title, section, text })) {
        expect(start).toBeGreaterThanOrEqual(0)
        expect(end).toBeGreaterThan(start)
        expect(end).toBeLessThanOrEqual(text.length)
        expect(text.slice(start, end).trim()).toBe(text.slice(start, end))
      }
    }
  }
})
