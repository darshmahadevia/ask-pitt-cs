import { readFileSync } from "node:fs"
import { expect, test } from "vitest"
import type { Source } from "./api"
import { citedCourseRule, mentionedEvents, parseCourseRule, plainText, type Requirement, splitClaims, usefulLinks } from "./structure"

const listings: Source[] = JSON.parse(readFileSync("data/courses.json", "utf8"))

const source = (fields: Partial<Source>): Source => ({
  id: "one",
  title: "Page",
  section: "Section",
  text: "",
  url: "https://www.sci.pitt.edu/",
  checked: "2026-12-25",
  period: null,
  links: [],
  ...fields,
})
const claim = (text: string, ...source_ids: string[]) => ({ text, source_ids })

/** Writes a rule back out with every group in parentheses. */
const write = (rule: Requirement): string =>
  typeof rule === "string" ? rule : `(${rule.of.map(write).join(` ${rule.join} `)})`
const read = (text: string) => {
  const rule = parseCourseRule(text)
  return rule && [write(rule.requirement), rule.grade]
}

test("claims split into sentences that keep their citations", () => {
  expect(splitClaims([claim("Complete the form. Forms received late count for the next term.", "one")])).toEqual([
    claim("Complete the form.", "one"),
    claim("Forms received late count for the next term.", "one"),
  ])
})

test.each([
  "No. An approved internship can satisfy the capstone.",
  "Yes. A withdrawal counts as an attempt.",
  "Submit it by 5:00 p.m. Eastern Time.",
  "You need a grade of C. MATH 0480 also counts.",
])("%s stays whole", (text) => {
  expect(splitClaims([claim(text)])).toHaveLength(1)
})

test("published rules keep their logic", () => {
  expect(
    read(
      "PREQ: (CS 0441 or CS 0406) and ((CS 0445 or CS 0455 or COE 0445) or (CS 0245 and CS 0207)); (MIN GRADE 'C' or Transfer FOR ALL COURSES LISTED)",
    ),
  ).toEqual([
    "((CS 0441 or CS 0406) and (CS 0445 or CS 0455 or COE 0445 or (CS 0245 and CS 0207)))",
    "A grade of C or better, or transfer credit, in every course listed",
  ])
  expect(read("CS 0447 and (STAT 1000 or 1100 or MATH 1153)")).toEqual([
    "(CS 0447 and (STAT 1000 or STAT 1100 or MATH 1153))",
    null,
  ])
  expect(read("CS 1501 (Min Grade 'C')")).toEqual(["CS 1501", "A grade of C or better"])
})

test.each([
  "CS 1501 or COE 1501 and (STAT 1000 or 1100)",
  "CS 0441 and ((CS or COE 0447) or (CS 0406 and 0456))",
  "CS (0441 and 0445) or (0406 and 0455)",
  "CS 0445 or CS 0455; CREQ: CS 0447",
  "CS 0445 (MIN GRADE 'C' or Transfer), MIN GPA: 3.25",
  "(CS 0445 and CS 0449",
  "",
])("a rule that can't be read with certainty is left alone: %s", (text) => {
  expect(parseCourseRule(text)).toBeNull()
})

test("every rule in the collection keeps all of its course numbers, or is left alone", () => {
  const rules = listings.flatMap(({ text }) => /^Course Requirements:\s*(.+)$/m.exec(text)?.[1] ?? [])
  const parsed = rules.filter((rule) => {
    const result = parseCourseRule(rule)
    if (result) expect(write(result.requirement).match(/\d{4}/g)).toEqual(rule.match(/\d{4}/g))
    return result
  })
  expect(rules.length).toBeGreaterThan(40)
  expect(parsed.length).toBeGreaterThan(rules.length / 2)
})

test("a checklist uses the cited listing, never a rule invented in the answer", () => {
  const listing = source({ title: "CS 1502 FORMAL METHODS", text: "Course Requirements: PREQ: CS 0441" })
  const answer = claim("CS 1502 requires CS 9999.", "one")
  expect(citedCourseRule(answer, [listing])).toEqual({ course: "CS 1502", rule: "PREQ: CS 0441" })
  expect(citedCourseRule(answer, [source({ id: "other" })])).toBeNull()
  expect(citedCourseRule(claim("CS 1502 is three credits.", "one"), [listing])).toBeNull()
  expect(citedCourseRule(claim("Both courses have prerequisites.", "one", "two"), [listing])).toBeNull()
})

test("only calendar dates the answer mentions stand out", () => {
  const calendar = source({
    text: [
      "Event: Classes Begin | Begins: 1/11/2027 Monday | Ends: 1/11/2027 Monday | Campus: All Campuses",
      "Event: Add/Drop Ends | Begins: 1/2/2027 Saturday | Ends: 1/2/2027 Saturday | Campus: All Campuses",
    ].join("\n"),
  })
  // The narrow space is how the model writes dates.
  expect(mentionedEvents([claim("It is January\u202f11, 2027.", "one")], [calendar]).map(({ name }) => name)).toEqual([
    "Classes Begin",
  ])
  expect(mentionedEvents([claim("It is January 21.", "one")], [calendar])).toEqual([])
  expect(mentionedEvents([claim("It is January 11.", "other")], [calendar])).toEqual([])
})

test("useful links lead with something to do and never repeat", () => {
  const links = ["Calendars", "Withdrawal Request Form", "Calendars", "Policy", "FAQ"].map((label) => ({
    label,
    url: `https://www.pitt.edu/${label}`,
  }))
  expect(usefulLinks([source({ links })]).map(({ label }) => label)).toEqual([
    "Withdrawal Request Form",
    "Calendars",
  ])
})

test("a different year and a date shared by two events do not highlight a row", () => {
  const text = "Event: Classes Begin | Begins: 1/11/2027 Monday | Ends: 1/11/2027 Monday | Campus: All Campuses"
  const calendar = source({ text })
  expect(mentionedEvents([claim("January 11, 2026", "one")], [calendar])).toEqual([])
  expect(mentionedEvents([claim("January 11 2026", "one")], [calendar])).toEqual([])
  const shared = source({ text: text + "\n" + text.replace("Classes Begin", "Enrollment Ends") })
  expect(mentionedEvents([claim("January 11, 2027", "one")], [shared])).toEqual([])
})


test.each(["partial", "conflict"] as const)("the copy preserves %s warnings", (mode) => {
  const text = plainText("Question", { mode, claims: [claim("Statement", "one")], sources: [source({})], reason: null })
  expect(text).toContain(mode === "partial" ? "Partial answer" : "Pages disagree")
  expect(text).toContain("SCI advising")
  expect(text).toContain("Statement [1]")
})
