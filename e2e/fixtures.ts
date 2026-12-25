import type { Page } from "@playwright/test"
import type { Answer, Source } from "../src/api"

const MAJOR_URL = "https://www.sci.pitt.edu/academics/undergraduate-degrees/computer-science"

/** Shaped like API responses. The passages are test copy, not verified Pitt text. */
const capstone: Source = {
  id: "major-capstone",
  title: "Computer Science major",
  section: "Required Courses for the Major › Capstone Course",
  text: "Students must complete a capstone course. An approved three-credit academic internship may be used to satisfy the capstone requirement. Students need approval before the internship begins.",
  url: MAJOR_URL,
  checked: "2026-12-24",
  period: null,
  links: [{ label: "Internship approval form", url: "https://www.sci.pitt.edu/student-resources/undergraduate-forms" }],
}

const electives: Source = {
  id: "major-electives",
  title: "Computer Science major",
  section: "Required Courses for the Major › Upper-Level Elective Courses",
  text: "Students must complete six upper-level electives.\nInternships and directed studies may not be counted as upper-level electives.",
  url: MAJOR_URL,
  checked: "2026-12-24",
  period: null,
  links: [],
}

const calendar: Source = {
  id: "calendar-withdraw",
  title: "Academic Calendar 2026–2027",
  section: "Spring Term 2027, monitored withdrawal deadline",
  text: "Event: Monitored withdrawal deadline | Begins: 3/19/2027 Friday | Ends: 3/19/2027 Friday | Campus: All Campuses",
  url: "https://www.registrar.pitt.edu/sites/default/files/assets/PDF/Academic%20Calendar%202026-2027_Apple.pdf#page=5",
  checked: "2026-12-24",
  period: "Spring 2027",
  links: [{ label: "SCI Undergraduate Forms", url: "https://www.sci.pitt.edu/student-resources/undergraduate-forms" }],
}

const catalog: Source = {
  id: "catalog-1501",
  title: "2026–27 Undergraduate Catalog",
  section: "CS 1501 Algorithms and Data Structures 2",
  text: "Prerequisites: CS 0445 and MATH 0480, minimum grade C in each.",
  url: "https://catalog.upp.pitt.edu/preview_course_nopop.php?catoid=241&coid=1382246",
  checked: "2026-12-24",
  period: "2026–27 catalog",
  links: [],
}

const listing: Source = {
  id: "sci-1501",
  title: "SCI course listing",
  section: "CS 1501",
  text: "Prerequisites: CS 0445, minimum grade C.",
  url: "https://courses.sci.pitt.edu/courses/view/CS-1501",
  checked: "2026-12-24",
  period: null,
  links: [],
}

export const answers = {
  answer: {
    mode: "answer",
    claims: [
      {
        text: "No. An approved three-credit academic internship can satisfy your CS capstone.",
        source_ids: ["major-capstone"],
      },
      {
        text: "Internships cannot count toward your upper-level CS electives.",
        source_ids: ["major-electives"],
      },
    ],
    sources: [capstone, electives],
    reason: null,
  },
  partial: {
    mode: "partial",
    claims: [
      {
        text: "Withdraw from a full-term class by March 19, 2027.",
        source_ids: ["calendar-withdraw"],
      },
      {
        text: "The calendar doesn't say how to submit the form after that date.",
        source_ids: ["calendar-withdraw"],
      },
    ],
    sources: [calendar],
    reason: null,
  },
  conflict: {
    mode: "conflict",
    claims: [
      { text: "CS 1501 requires both CS 0445 and MATH 0480 with a C or better.", source_ids: ["catalog-1501"] },
      { text: "CS 1501 requires CS 0445 with a C or better. MATH 0480 isn't listed.", source_ids: ["sci-1501"] },
    ],
    sources: [catalog, listing],
    reason: null,
  },
  sources: {
    mode: "sources",
    claims: [],
    sources: [electives, capstone, calendar],
    reason: "unavailable",
  },
  no_match: {
    mode: "no_match",
    claims: [],
    sources: [],
    reason: "insufficient",
  },
  no_match_with_links: {
    mode: "no_match",
    claims: [],
    sources: [{ ...listing, title: "SCI courses", section: "Current sections", url: "https://courses.sci.pitt.edu/" }],
    reason: "insufficient",
  },
} satisfies Record<string, Answer>

/** Answers every question with `body`, after `hold` settles when given. */
export async function mockAsk(page: Page, body: unknown, options: { status?: number; hold?: Promise<void> } = {}) {
  await page.route("**/api/ask", async (route) => {
    await options.hold
    await route.fulfill({ status: options.status ?? 200, json: body })
  })
}
