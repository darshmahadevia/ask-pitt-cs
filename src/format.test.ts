import { expect, test } from "vitest"
import { calmTitle, keepTogether, passageText, pdfPage, placeInDocument, provenance, siteOf } from "./format"

test("provenance states the period when the page has one", () => {
  expect(provenance({ period: "Spring 2027", checked: "2026-12-01" })).toBe("Spring 2027, checked Dec\u00a01,\u00a02026")
  expect(provenance({ period: null, checked: "2026-12-01" })).toBe("Checked Dec\u00a01,\u00a02026")
})

test("the closest heading leads and its parents join the document title", () => {
  expect(placeInDocument({ title: "CS major", section: "Required Courses › Capstone Course" })).toEqual({
    heading: "Capstone Course",
    location: "CS major › Required Courses",
  })
  // Only a course listing repeats its section in its title.
  expect(placeInDocument({ title: "Technology Help Desk (Pitt Digital)", section: "Technology Help Desk" })).toEqual({
    heading: "Technology Help Desk",
    location: "Technology Help Desk (Pitt Digital)",
  })
  expect(placeInDocument({ title: "Student Success", section: "CS Peer Tutoring" })).toEqual({
    heading: "CS Peer Tutoring",
    location: "Student Success",
  })
})

test("only calendar rows are split into lines", () => {
  expect(passageText("Event: Deadline | Begins: 3/19/2027")).toBe("Event: Deadline\nBegins: 3/19/2027")
  expect(passageText("Event: A | Begins: 1/1/2027\nEvent: B | Begins: 1/2/2027")).toBe(
    "Event: A\nBegins: 1/1/2027\n\nEvent: B\nBegins: 1/2/2027",
  )
  expect(passageText("Choose A | B.")).toBe("Choose A | B.")
})

test("a day stays with its month, and a year may wrap", () => {
  expect(keepTogether("Due March 19, 2027, not in March 2028.")).toBe("Due March\u00a019, 2027, not in March 2028.")
})

test("course codes stay on one line", () => {
  expect(keepTogether("Take CS 0445 or MATH 0480 in Fall 2026.")).toBe(
    "Take CS\u00a00445 or MATH\u00a00480 in Fall 2026.",
  )
})

test.each([
  ["https://www.sci.pitt.edu/advising", "sci.pitt.edu", null],
  ["https://www.registrar.pitt.edu/Calendar.pdf#page=5", "registrar.pitt.edu", "PDF page 5"],
  ["https://www.registrar.pitt.edu/Calendar.pdf", "registrar.pitt.edu", "PDF"],
])("%s names its site, and its page in a PDF", (url, site, page) => {
  expect(siteOf(url)).toBe(site)
  expect(pdfPage(url)).toBe(page)
})

test("a course listing is headed by its full name, without shouting", () => {
  const section = "SCI listing only. Catalog comparison unavailable. › CS 0441"
  expect(placeInDocument({ title: "CS 0441 DISCRETE STRUCTURES FOR CS", section })).toEqual({
    heading: "CS 0441 Discrete Structures for CS",
    location: "SCI listing only. Catalog comparison unavailable.",
  })
  expect(calmTitle("CS 1637 INTRODUCTION TO HUMAN-COMPUTER INTERACTION")).toBe(
    "CS 1637 Introduction to Human-Computer Interaction",
  )
  expect(calmTitle("CS 1906 COOPERATIVE PROGRAM (replacing ENGR 1093, effective January 1, 2020)")).toBe(
    "CS 1906 Cooperative Program (replacing ENGR 1093, effective January 1, 2020)",
  )
})
