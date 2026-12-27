import AxeBuilder from "@axe-core/playwright"
import { expect, type Page, test } from "@playwright/test"
import { CAN_ANSWER, CANNOT_ANSWER, EXAMPLES } from "../src/content"
import { answers, mockAsk, pause } from "./fixtures"

const QUESTION = EXAMPLES[0].question

const questionBox = (page: Page) => page.getByRole("textbox", { name: "Your question" })
const askButton = (page: Page) => page.getByRole("button", { name: "Ask", exact: true })
const asked = (page: Page) => page.getByRole("heading", { level: 2 })
const answerHeadings = (page: Page) => page.getByRole("heading", { name: "Answer", exact: true })
/** What to ask next, at the end of a thread. */
const suggestions = (page: Page) => page.locator(".examples button")
/** The button on the first screen that holds the examples. */
const examplesButton = (page: Page) => page.getByRole("button", { name: "Examples", exact: true })
const example = (page: Page, name: string) => page.getByRole("menuitem", { name, exact: true })
const sourceToggle = (page: Page, name: RegExp) => page.getByRole("heading", { level: 3 }).getByRole("button", { name })
const sourcesButton = (page: Page) => page.getByRole("button", { name: /^\d+ sources?$/ })

/** The pages behind a written answer, once its sources are shown. */
const sourceLinks = (page: Page) => page.locator(".source-links").getByRole("link")

const evidence = (page: Page) => page.locator(".evidence")

const picture = (page: Page) =>
  page.locator(".horizon canvas").evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL())

async function askQuestion(page: Page, body: unknown, options?: Parameters<typeof mockAsk>[2]) {
  await mockAsk(page, body, options)
  await page.goto("/")
  await questionBox(page).fill(QUESTION)
  await askButton(page).click()
}

test("an example is asked in full as soon as it is chosen", async ({ page }) => {
  const sent: unknown[] = []
  await page.route("**/api/ask", (route) => {
    sent.push(route.request().postDataJSON())
    return route.fulfill({ json: answers.answer })
  })
  await page.goto("/")
  await expect(page.getByRole("menuitem")).toHaveCount(0)
  await examplesButton(page).click()
  await expect(page.getByRole("menuitem")).toHaveText(EXAMPLES.map(({ question }) => question))

  await example(page, QUESTION).click()
  await expect(asked(page)).toHaveText([QUESTION])
  await expect(answerHeadings(page)).toBeAttached()
  await expect(questionBox(page)).toHaveValue("")
  expect(sent).toEqual([{ question: QUESTION }])
})

test("the question mark says what can be asked, fits the screen and gives focus back", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  const button = page.getByRole("button", { name: "What you can ask" })
  const panel = page.getByRole("dialog", { name: "What you can ask" })
  await expect(panel).toBeHidden()

  for (const size of [page.viewportSize(), { width: 320, height: 568 }, { width: 844, height: 390 }]) {
    if (size) await page.setViewportSize(size)
    await button.click()
    await expect(panel.getByRole("listitem")).toHaveCount(CAN_ANSWER.length + CANNOT_ANSWER.length)
    await expect(panel).toHaveCSS("opacity", "1")
    await expect(panel).toBeInViewport({ ratio: 1 })
    // Where a question goes can be read before anyone types one.
    await expect(panel).toContainText("Questions aren't saved here. They go to an AI service")
    await expect(panel).toContainText("so leave out names, student IDs and private records.")
    await expectAccessible(page, "help")
    await page.keyboard.press("Escape")
    await expect(panel).toBeHidden()
    await expect(button).toBeFocused()
  }

  // It stays within reach once a question has been asked, and doesn't disturb the thread.
  await page.setViewportSize({ width: 390, height: 640 })
  await askQuestion(page, answers.answer)
  await expect(answerHeadings(page)).toBeAttached()
  await expect(page.locator(".new-chat span")).toBeInViewport({ ratio: 1 })
  await button.press("Enter")
  await expect(panel).toBeFocused()
  await panel.evaluate((element) => element.scrollTo(0, element.scrollHeight))
  await expect(panel.getByRole("button", { name: "Close" })).toBeInViewport({ ratio: 1 })
  await expectAccessible(page, "help in a thread")
  await panel.getByRole("button", { name: "Close" }).click()
  await expect(button).toBeFocused()
  await expect(asked(page)).toHaveText([QUESTION])
})

test("the words are there at once, while the picture rises behind them on the first visit only", async ({ page }) => {
  await mockAsk(page, answers.answer)
  /** How much of the picture's upper half is drawn. */
  const risen = () =>
    page.locator(".horizon canvas").evaluate((canvas: HTMLCanvasElement) => {
      const { data } = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height / 2)
      return data.reduce((count, value, index) => count + (index % 4 === 3 && value > 0 ? 1 : 0), 0)
    })
  await page.goto("/")
  await expect(page.locator(".pitch")).toHaveText("Pitt CS answers you can check.")
  // No part of the page waits for an entrance, so a question can be typed straight away.
  expect(await page.locator(".pitch, .ask-box, .examples-button").evaluateAll((parts) => parts.map((part) => getComputedStyle(part).opacity))).toEqual(["1", "1", "1"])
  const first = await risen()
  await expect.poll(risen).toBeGreaterThan(first + 200)

  await questionBox(page).fill(QUESTION)
  await askButton(page).click()
  await expect(answerHeadings(page)).toBeAttached()
  await page.getByRole("button", { name: "New chat" }).click()
  // Well before it could have risen again.
  await expect.poll(risen, { timeout: 700 }).toBeGreaterThan(200)
})

test("the light in the picture follows the pointer", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto("/")
  /** How bright each side of the tower is. */
  const sides = () =>
    page.locator(".horizon canvas").evaluate((canvas: HTMLCanvasElement) => {
      const { width, height } = canvas
      const { data } = canvas.getContext("2d")!.getImageData(0, 0, width, height)
      const totals = { left: 0, right: 0 }
      for (let y = Math.floor(height * 0.25); y < height * 0.45; y++) {
        const drawn = []
        for (let x = Math.floor(width * 0.6); x < width; x++) {
          const at = (y * width + x) * 4
          // Only the tower is this bright so high up.
          if (data[at + 3]! > 200 && data[at]! > 60) drawn.push(x)
        }
        for (const x of drawn) totals[x < width * 0.76 ? "left" : "right"] += 1
      }
      return totals.left - totals.right
    })
  await page.mouse.move(790, 230)
  await expect.poll(sides, { timeout: 8000 }).toBeGreaterThan(80)
  const fromLeft = await sides()
  await page.mouse.move(1240, 230)
  await expect.poll(sides, { timeout: 8000 }).toBeLessThan(fromLeft - 80)
})

test("a citation opens Pitt's words under its claim, with the supporting sentence marked", async ({ page }) => {
  await askQuestion(page, answers.answer)
  const first = page.getByRole("button", { name: "Source 1, Capstone Course", exact: true })
  const second = page.getByRole("button", { name: "Source 2, Upper-Level Elective Courses", exact: true })
  await expect(first).toHaveAttribute("aria-expanded", "false")
  await expect(evidence(page)).toHaveCount(0)

  await second.click()
  await expect(second).toBeFocused()
  await expect(second).toHaveAttribute("aria-expanded", "true")
  await expect(page.locator(".points .evidence mark")).toHaveText(
    "Internships and directed studies may not be counted as upper-level electives.",
  )
  await expect(evidence(page)).not.toContainText("six upper-level electives")
  await expect(evidence(page).getByText("Computer Science major · Checked Dec 24, 2026")).toBeVisible()

  // Both can stay open, to compare.
  await first.click()
  await expect(evidence(page)).toHaveCount(2)
  const whole = page.getByRole("button", { name: "More of this passage" }).first()
  await whole.click()
  await expect(evidence(page).first()).toContainText("Students need approval before the internship begins.")
  await page.getByRole("button", { name: "Less of this passage" }).click()
  await expect(evidence(page).first()).not.toContainText("Students need approval")

  await first.press("Enter")
  await expect(first).toHaveAttribute("aria-expanded", "false")
  await expect(evidence(page)).toHaveCount(1)

  // The document's name is the link to it.
  await expect(evidence(page).getByRole("link", { name: /Upper-Level Elective Courses/ })).toHaveAttribute(
    "href",
    answers.answer.sources[1]!.url,
  )

  // The list of sources is left as it was, folded under the reply.
  await expect(sourcesButton(page)).toHaveAttribute("aria-expanded", "false")
  await sourcesButton(page).click()
  await expect(sourcesButton(page)).toHaveAttribute("aria-expanded", "true")
  await expect(sourceLinks(page)).toHaveText([/^Capstone Course/, /^Upper-Level Elective Courses/])
})

test("the whole passage shows, unmarked, when no sentence clearly matches", async ({ page }) => {
  const [claim] = answers.answer.claims
  await askQuestion(page, { ...answers.answer, claims: [{ ...claim, text: "Ask your advisor first." }] })
  await page.locator(".citation button").click()
  await expect(evidence(page)).toContainText("No single sentence clearly matches this.")
  await expect(evidence(page)).toContainText("Students must complete a capstone course.")
  await expect(evidence(page).locator("mark")).toHaveCount(0)
  await expect(evidence(page).getByRole("button")).toHaveCount(0)
})

test("a long passage with nothing marked starts folded, and opens in full", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  const [claim] = answers.answer.claims
  const [source] = answers.answer.sources
  const text = `${"Students plan each term with an advisor and keep a copy of the plan. ".repeat(12)}The last line.`
  await askQuestion(page, { ...answers.answer, claims: [{ ...claim, text: "Zebra." }], sources: [{ ...source!, text }] })
  await page.locator(".citation button").click()
  const passage = evidence(page).locator(".passage")
  const folded = () => passage.evaluate((element) => element.scrollHeight > element.clientHeight + 1)
  await expect.poll(folded).toBe(true)
  await page.getByRole("button", { name: "More of this passage" }).click()
  await expect.poll(folded).toBe(false)
  await expect(passage).toContainText("The last line.")
})

test("sources only opens the best passage and previews the rest", async ({ page }) => {
  await askQuestion(page, answers.sources)
  await expect(page.getByRole("heading", { name: "Closest sources" })).toBeVisible()
  await expect(page.getByText("Written answers are unavailable right now.")).toBeVisible()
  await expect(sourceToggle(page, /Upper-Level/)).toHaveAttribute("aria-expanded", "true")
  await expect(sourceToggle(page, /Capstone/)).toHaveAttribute("aria-expanded", "false")

  await expect(page.locator(".source-preview").last()).not.toContainText("|")

  await sourceToggle(page, /Spring Term 2027/).click()
  await expect(page.locator(".passage", { hasText: "Ends: 3/19/2027 Friday\nCampus: All Campuses" })).toBeVisible()
  await expect(page.getByRole("link", { name: /Open on registrar.pitt.edu/ })).toBeVisible()
  await expect(page.getByRole("link", { name: /SCI Undergraduate Forms/ })).toBeVisible()
})

test("a deadline stands out even without a written answer", async ({ page }) => {
  await mockAsk(page, { ...answers.sources, sources: [...answers.sources.sources].reverse() })
  await page.goto("/")
  await examplesButton(page).click()
  await example(page, EXAMPLES[2].question).click()
  await expect(page.locator(".dates")).toContainText("Friday, March 19, 2027")
})

test("a conflict attributes each rule and opens the passage behind each one", async ({ page }) => {
  await askQuestion(page, answers.conflict)
  await expect(page.getByRole("heading", { name: "Pages disagree" })).toBeVisible()
  await expect(page.locator(".claim-source")).toHaveText(["2026–27 Undergraduate Catalog", "SCI course listing"])
  const positions = page.locator(".position")
  await expect(positions.first().locator(".evidence")).toContainText("CS 0445 and MATH 0480, minimum grade C in each.")
  await expect(positions.last().locator(".evidence")).toContainText("Prerequisites: CS 0445, minimum grade C.")
  for (const citation of await page.locator(".citation button").all()) {
    await expect(citation).toHaveAttribute("aria-expanded", "true")
  }
  await sourcesButton(page).click()
  await expect(page.locator(".source-links li")).toContainText([/2026–27 Undergraduate Catalog/, /SCI course listing/])
  await expect(page.getByRole("link", { name: /SCI advising/ })).toBeVisible()
})

test("with wide margins, evidence opens beside its citation and the answer stays put", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.setViewportSize({ width: 1440, height: 900 })
  await askQuestion(page, answers.detailed)
  const lines = page.locator(".lead, .dates, .points li, .reply-actions")
  const places = () => lines.evaluateAll((all) => all.map((line) => Math.round(line.getBoundingClientRect().top + scrollY)))
  await expect(page.locator(".next")).toHaveCSS("opacity", "1")
  // The passages' font is here before any of them opens, so none rewraps as it does.
  await expect.poll(() => page.evaluate(() => document.fonts.check('1em "Source Serif 4 Variable"'))).toBe(true)
  const before = await places()
  const citations = await page.locator(".citation button").all()
  for (const citation of citations) await citation.click()
  await expect(evidence(page)).toHaveCount(citations.length)
  expect(await places()).toEqual(before)

  // They stack without covering each other or the answer.
  const column = (await page.locator(".findings").boundingBox())!
  const notes = await evidence(page).evaluateAll((all) => all.map((note) => note.getBoundingClientRect().toJSON()))
  for (const [index, note] of notes.entries()) {
    expect(note.left).toBeGreaterThan(column.x + column.width)
    expect(note.right).toBeLessThanOrEqual(1440)
    if (index > 0) expect(note.top).toBeGreaterThanOrEqual(notes[index - 1]!.bottom)
  }
})

test("a partial answer says what to do about the rest", async ({ page }) => {
  await askQuestion(page, answers.partial)
  await expect(page.getByRole("heading", { name: "Partial answer" })).toBeVisible()
  await expect(page.getByText("Confirm the rest with")).toBeVisible()
  await expect(page.getByRole("link", { name: /SCI advising/ })).toBeVisible()
})

test("no match offers a next step and any helpful pages", async ({ page }) => {
  await askQuestion(page, answers.no_match_with_links)
  await expect(page.getByText("The Pitt pages collected here don't answer this.")).toBeVisible()
  await expect(page.getByRole("link", { name: /Current sections/ })).toHaveAttribute(
    "href",
    "https://courses.sci.pitt.edu/",
  )
})

test("an answer leads with its point, then the date, the steps and the forms", async ({ page }) => {
  await askQuestion(page, answers.detailed)
  await expect(page.locator(".findings .cited").first()).toContainText("The withdrawal deadline for Spring 2027 is March 19, 2027.")
  // The date is said once, set large inside the answer's own sentence, with its weekday and campus from Pitt's calendar.
  await expect(page.locator(".dates .date-when")).toHaveText(["March 19, 2027."])
  await expect(page.locator(".dates")).toContainText("Friday. All Campuses.")
  await expect(page.locator(".result-content").getByText("March 19, 2027")).toHaveCount(1)
  await expect(page.locator(".points li")).toHaveCount(2)
  // Things to do in order are an ordered list.
  await expect(page.locator("ol.points li")).toHaveCount(2)
  await expect(page.locator(".points li").last()).toContainText("before 5:00\u00a0p.m. Eastern Time.")
  // The form itself, without the page that lists it. That page and the calendars wait with the sources.
  await expect(page.getByRole("list", { name: "Useful links" }).getByRole("link")).toHaveText([
    /^Withdraw from SCI courses \(CMPINF, CS, INFSCI\) form/,
  ])
  await sourcesButton(page).click()
  await expect(page.getByRole("list", { name: "Related pages" }).getByRole("link")).toHaveText([/^University Academic Calendars/])

  // Every line of the answer still opens the passage it came from.
  await page.locator(".points li").last().getByRole("button", { name: /^Source 2,/ }).click()
  await expect(page.locator(".points li").last().locator(".evidence")).toContainText("Withdraw from a Course")
})

test("a range of dates is said once, with what the calendar adds under it", async ({ page }) => {
  const [calendar] = answers.detailed.sources
  const text =
    "Event: Thanksgiving Recess for Students | Begins: 11/22/2026 Sunday | Ends: 11/29/2026 Sunday | Campus: All Campuses"
  const says = (claim: string) => ({
    ...answers.answer,
    claims: [{ text: claim, source_ids: [calendar!.id] }],
    sources: [{ ...calendar!, text }],
  })
  await askQuestion(page, says("It runs from November 22 to November 29, 2026."))
  await expect(page.locator(".date-when")).toHaveText(["November 22 to November 29, 2026."])
  await expect(page.locator(".date-name")).toHaveText("Sunday to Sunday. Thanksgiving Recess for Students. All Campuses.")
  await expect(page.locator(".result-content").getByText("November 29")).toHaveCount(1)
  await page.locator(".citation button").click()
  await expect(evidence(page).locator("mark")).toContainText("Begins: 11/22/2026 Sunday")

  // A date the sentence leaves out is added, not lost.
  await page.unroute("**/api/ask")
  await askQuestion(page, says("Yes. Break starts November 22, 2026."))
  await expect(page.locator(".verdict")).toHaveText("Yes.")
  await expect(page.locator(".date-when")).toHaveText(["November 22, 2026."])
  await expect(page.locator(".date-name")).toContainText("Ends Sunday, November 29, 2026.")
})

test("a chat says once, under the box, that AI can be wrong", async ({ page }) => {
  await mockAsk(page, answers.answer)
  await page.goto("/")
  await expect(page.getByText("AI can give wrong answers")).toHaveCount(0)
  await questionBox(page).fill(QUESTION)
  await askButton(page).click()
  await expect(answerHeadings(page)).toBeAttached()
  await expect(page.getByText("AI can give wrong answers")).toHaveCount(1)
  await expect(page.getByText("AI can give wrong answers")).toBeInViewport({ ratio: 1 })
})

test("a course rule becomes a checklist, with Pitt's wording in its source", async ({ page }) => {
  await askQuestion(page, answers.rule)
  await expect(page.locator(".lead")).toContainText("CS\u00a01501 has two prerequisite groups.")
  await expect(page.getByText("SCI lists all of these as required for CS 1501.")).toBeVisible()
  await expect(page.getByText("A course you didn't mention may already count.")).toBeVisible()
  await expect(page.locator(".requirements li")).toHaveText([
    "CS\u00a00441 or CS\u00a00406",
    "CS\u00a00445 or CS\u00a00455 or COE\u00a00445 or (CS\u00a00245 and CS\u00a00207)",
  ])
  await expect(page.getByText("so I can’t confirm individual eligibility.")).toBeVisible()
  await page.getByRole("button", { name: /^Source 1, CS.1501 Algorithms and Data Structures 2/ }).nth(1).click()
  await expect(page.getByText("((CS 0445 or CS 0455 or COE 0445) or (CS 0245 and CS 0207))")).toBeVisible()
})

test("an answer can be copied with its sources", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await askQuestion(page, answers.answer)
  await page.getByRole("button", { name: "Copy" }).click()
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible()
  const copied = await page.evaluate(() => navigator.clipboard.readText())
  expect(copied).toContain("Internships cannot count toward your upper-level CS electives. [2]")
  expect(copied).toContain(`[2] Upper-Level Elective Courses, Computer Science major\n${answers.answer.sources[1]!.url}`)
})

for (const name of ["detailed", "rule", "conflict", "sources"] as const) {
  test(`the ${name} answer fits every screen and text size`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await askQuestion(page, answers[name])
    await expect(page.locator(".result-content")).toBeVisible()
    // The invisible touch area around a citation may reach past the end of its line.
    await page.addStyleTag({ content: ".citation .marker::after { inset: 0 !important }" })
    for (const citation of await page.locator(".citation button").all()) await citation.click()
    if (await sourcesButton(page).count()) await sourcesButton(page).click()
    for (const width of [320, 360, 390, 512, 640, 768, 1024, 1280, 1920]) {
      await page.setViewportSize({ width, height: 844 })
      for (const scale of [100, 150, 200]) {
        const problems = await page.evaluate((percent) => {
          document.documentElement.style.fontSize = `${percent}%`
          const parts = document.querySelectorAll(".question h2, .lead, .date, .day, .rule, .requirements li, .position, .points p, .evidence, .evidence .passage, .useful-links a, .origin, .source-heading")
          return {
            sideways: document.documentElement.scrollWidth > innerWidth,
            clipped: [...parts].filter((part) => part.scrollWidth > part.clientWidth + 1).map((part) => part.textContent),
          }
        }, scale)
        expect(problems, `${width}px at ${scale}%`).toEqual({ sideways: false, clipped: [] })
      }
    }
  })
}

test("loading and completion are announced, and a second submit is ignored", async ({ page }) => {
  const { hold, release } = pause()
  let requests = 0
  page.on("request", (request) => {
    if (request.url().endsWith("/api/ask")) requests += 1
  })
  await askQuestion(page, answers.answer, { hold })

  await expect(page.getByRole("status").filter({ hasText: "Checking Pitt pages" })).toBeAttached()
  await expect(askButton(page)).toHaveAttribute("aria-disabled", "true")
  await questionBox(page).press("Enter")
  expect(requests).toBe(1)

  release()
  await expect(page.getByRole("status").filter({ hasText: "Answer, 2 sources" })).toBeAttached()
})

test("a failed question can be tried again in place", async ({ page }) => {
  await askQuestion(page, {}, { status: 500 })
  await expect(page.getByRole("heading", { name: "Couldn't answer" })).toBeVisible()
  await expect(suggestions(page)).toHaveCount(0)

  await page.unroute("**/api/ask")
  await mockAsk(page, answers.answer)
  await page.getByRole("button", { name: "Try again" }).click()
  await expect(answerHeadings(page)).toBeAttached()
  await expect(asked(page)).toHaveText([QUESTION])
  await expect(page.getByRole("heading", { name: "Couldn't answer" })).toHaveCount(0)
})

test("each new question joins the thread and rises to the top of it", async ({ page }) => {
  await askQuestion(page, answers.sources)
  await expect(page.getByRole("heading", { name: "Closest sources" })).toBeVisible()

  await page.unroute("**/api/ask")
  await mockAsk(page, answers.answer)
  await questionBox(page).fill("What about directed study?")
  await questionBox(page).press("Enter")
  await expect(asked(page)).toHaveText([QUESTION, "What about directed study?"])
  await expect(answerHeadings(page)).toBeAttached()

  const below = async () => {
    const bar = await page.locator(".masthead").boundingBox()
    const bubble = await asked(page).last().boundingBox()
    return bubble!.y - (bar!.y + bar!.height)
  }
  await expect.poll(below).toBeLessThan(60)
  expect(await below()).toBeGreaterThan(0)

  // Both answers cite the same pages, and each citation still opens the passage under its own claim.
  await page.getByRole("button", { name: "Source 1, Capstone Course", exact: true }).click()
  await expect(page.locator(".turn").last().locator(".evidence")).toHaveCount(1)
  await expect(evidence(page)).toHaveCount(1)
})

test("examples that were asked are not suggested again", async ({ page }) => {
  await askQuestion(page, answers.answer)
  await expect(suggestions(page)).toHaveCount(2)
  await expect(page.getByRole("button", { name: QUESTION })).toHaveCount(0)
  await suggestions(page).first().focus()
  await page.keyboard.press("Enter")
  await expect(asked(page)).toHaveText([QUESTION, EXAMPLES[1].question])
  await expect(suggestions(page).first()).toHaveText(EXAMPLES[2].question)
})

test("a press anywhere on the box starts a question", async ({ page }) => {
  await page.goto("/")
  await expect(questionBox(page)).not.toBeFocused()
  const { height } = (await page.locator(".ask-box").boundingBox())!
  await page.locator(".ask-box").click({ position: { x: 30, y: height - 12 } })
  await expect(questionBox(page)).toBeFocused()
})

test("empty and overlong questions are explained before sending", async ({ page }) => {
  await page.goto("/")
  await questionBox(page).fill("   ")
  await askButton(page).click()
  await expect(page.getByText("Type a question first.")).toBeVisible()
  await expect(questionBox(page)).toBeFocused()
  await expect(questionBox(page)).toHaveAttribute("aria-invalid", "true")

  await questionBox(page).fill("a".repeat(501))
  await expect(page.getByText("Shorten your question by 1 character.")).toBeVisible()
  await expect(askButton(page)).not.toHaveAttribute("data-ready")

  await questionBox(page).fill("a".repeat(500))
  await expect(page.getByText("500 of 500 characters")).toBeVisible()
  await expect(askButton(page)).toHaveAttribute("data-ready")
  await expect(questionBox(page)).not.toHaveAttribute("aria-invalid", "true")
})

test("the examples open and close from the keyboard, and one can be asked with it", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await mockAsk(page, answers.answer)
  await page.goto("/")
  await examplesButton(page).focus()
  await page.keyboard.press("Enter")
  await expect(example(page, EXAMPLES[0].question)).toBeFocused()
  await expectAccessible(page, "examples")
  await page.keyboard.press("Escape")
  await expect(page.getByRole("menuitem")).toHaveCount(0)
  await expect(examplesButton(page)).toBeFocused()

  await page.keyboard.press("Enter")
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Enter")
  await expect(asked(page)).toHaveText([EXAMPLES[1].question])
  // Focus lands somewhere useful, not on a button that is gone.
  const focused = await page.evaluate(() => document.activeElement?.tagName)
  expect(focused).toBe((await page.evaluate(() => matchMedia("(pointer: fine)").matches)) ? "TEXTAREA" : "BODY")
})

test("a missing question is forgotten once an example is asked", async ({ page }) => {
  await mockAsk(page, answers.answer)
  await page.goto("/")
  await askButton(page).click()
  await expect(page.getByText("Type a question first.")).toBeVisible()
  await examplesButton(page).click()
  await example(page, QUESTION).click()
  await expect(answerHeadings(page)).toBeAttached()
  // The library's hidden announcement of the same words may stay a little longer.
  await expect(page.locator(".ask-problem")).toHaveCount(0)
})

test("starting over keeps focus on the page", async ({ page }) => {
  await askQuestion(page, answers.answer)
  await page.getByRole("button", { name: "New chat" }).click()
  await expect(examplesButton(page)).toBeVisible()
  const focused = await page.evaluate(() => document.activeElement?.tagName)
  expect(focused).toBe((await page.evaluate(() => matchMedia("(pointer: fine)").matches)) ? "TEXTAREA" : "MAIN")
})

test("reduced motion keeps fades but nothing travels, grows or loops", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.addInitScript(() => {
    const seen = new Set<string>()
    Object.assign(window, { seenMotion: seen })
    document.addEventListener("transitionrun", (event) => seen.add(event.propertyName), true)
    document.addEventListener("animationstart", (event) => seen.add(event.animationName), true)
  })
  await askQuestion(page, answers.answer)
  await page.locator(".citation button").first().click()
  await expect(evidence(page)).toBeVisible()
  await page.locator(".citation button").first().click()
  await expect(evidence(page)).toHaveCount(0)
  await sourcesButton(page).click()
  await expect(sourceLinks(page).first()).toBeVisible()
  await sourcesButton(page).click()
  await expect(sourceLinks(page).first()).toBeHidden()
  // Passages shown in place of an answer open and close too.
  await page.unroute("**/api/ask")
  await mockAsk(page, answers.sources)
  await questionBox(page).fill("Another question")
  await askButton(page).click()
  await sourceToggle(page, /Capstone Course/).click()
  await expect(page.locator(".passage", { hasText: "Students must complete a capstone course." })).toBeVisible()
  await sourceToggle(page, /Capstone Course/).click()
  await expect(page.locator(".passage", { hasText: "Students must complete a capstone course." })).toBeHidden()

  const seen = await page.evaluate(() => [...(window as unknown as { seenMotion: Set<string> }).seenMotion])
  expect(seen).toContain("opacity")
  expect(seen.filter((name) => !["opacity", "visibility", "background-color", "color"].includes(name))).toEqual([])
})

test("the first screen's picture moves, and holds still with reduced motion", async ({ page }) => {
  await page.goto("/")
  const first = await picture(page)
  await expect.poll(() => picture(page)).not.toBe(first)

  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.reload()
  // Words that change size as their font arrives may move where the picture begins.
  await page.evaluate(() => document.fonts.ready.then(() => new Promise(requestAnimationFrame)))
  await page.waitForTimeout(100)
  const still = await picture(page)
  await page.mouse.move(200, 300)
  await page.waitForTimeout(500)
  expect(await picture(page)).toBe(still)
})

test("neighboring citations never take each other's taps", async ({ page }) => {
  const [claim] = answers.answer.claims
  const both = { ...claim, source_ids: ["major-capstone", "major-electives"] }
  await askQuestion(page, { ...answers.answer, claims: [both] })
  const [first, second] = [page.locator(".citation button").first(), page.locator(".citation button").last()]
  await second.scrollIntoViewIfNeeded()
  const boxes = [(await first.boundingBox())!, (await second.boundingBox())!] as const
  test.skip(boxes[0].y !== boxes[1].y, "The citations wrapped onto two lines.")
  const middle = (boxes[0].x + boxes[0].width + boxes[1].x) / 2
  const owners = await page.evaluate(
    ([x, y]) => [-2, 2].map((dx) => document.elementFromPoint(x! + dx, y!)?.getAttribute("aria-label")),
    [middle, boxes[0].y + boxes[0].height / 2],
  )
  expect(owners[0]).not.toMatch(/^Source 2/)
  expect(owners[1]).not.toMatch(/^Source 1/)
})

test("citations and controls are at least 44px to touch", async ({ page }) => {
  await askQuestion(page, answers.answer)
  const citation = page.locator(".citation button").first()
  await citation.scrollIntoViewIfNeeded()
  const reach = await citation.evaluate((button) => {
    const { left, top, width, height } = button.getBoundingClientRect()
    const [x, y] = [left + width / 2, top + height / 2]
    const corners = [-21, 21].flatMap((dx) => [-21, 21].map((dy) => document.elementFromPoint(x + dx, y + dy)))
    return corners.every((element) => element === button)
  })
  expect(reach).toBe(true)

  await citation.click()
  await sourcesButton(page).click()
  await expect(sourceLinks(page).first()).toBeVisible()
  const controls = page.locator(".ask-button, .new-chat, .copy, .show-sources, .useful-links a, .evidence .whole, .evidence a, .source-links a, .examples button")
  for (const control of await controls.all()) {
    expect((await control.boundingBox())?.height, await control.innerText()).toBeGreaterThanOrEqual(44)
  }
})

for (const fonts of ["site", "fallback"] as const) {
  test(`enlarged text in ${fonts} fonts reflows without overflowing`, async ({ page }) => {
    if (fonts === "fallback") await page.route("**/*.woff2", (route) => route.abort())
    await page.goto("/")
    // Fallback fonts differ between systems, so the test asks for the widest a visitor is likely to have.
    if (fonts === "fallback") await page.addStyleTag({ content: `:root { --sans: Verdana, "DejaVu Sans", sans-serif }` })
    await page.evaluate(() => document.fonts.ready)
    for (const width of [320, 360, 390, 512, 640, 768, 960, 1024, 1280, 1920]) {
      await page.setViewportSize({ width, height: 844 })
      for (const scale of [100, 125, 150, 200]) {
        const problems = await page.evaluate((percent) => {
          document.documentElement.style.fontSize = `${percent}%`
          const text = [...document.querySelectorAll("h1, h2, .pitch, .examples-button, footer p")]
          return {
            sideways: document.documentElement.scrollWidth > innerWidth,
            clipped: text.filter((element) => element.scrollWidth > element.clientWidth + 1).map((e) => e.textContent),
          }
        }, scale)
        expect(problems, `${width}px at ${scale}%`).toEqual({ sideways: false, clipped: [] })
      }
    }
  })
}

test("enlarged evidence reflows without scrolling sideways", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 })
  const [first, ...rest] = answers.sources.sources
  const wordy = { ...first, section: "Undergraduate Internships › Participation (page updated December 2025)" }
  await askQuestion(page, { ...answers.sources, sources: [wordy, ...rest] })
  await expect(sourceToggle(page, /Participation/)).toBeVisible()
  const sideways = await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%"
    return document.documentElement.scrollWidth - innerWidth
  })
  expect(sideways).toBeLessThanOrEqual(0)
})

test("starting over works even while an answer is on its way", async ({ page }) => {
  const { hold, release } = pause()
  await askQuestion(page, answers.answer, { hold })
  await expect(page.getByText("Checking pages")).toBeVisible()
  const aborted = page.waitForEvent("requestfailed", (request) => request.url().endsWith("/api/ask"))
  await page.getByRole("button", { name: "Ask Pitt CS, start over" }).click()
  await expect(examplesButton(page)).toBeVisible()
  await expect(questionBox(page)).toHaveValue("")

  release()
  await aborted
  await questionBox(page).fill("Another question")
  await expect(asked(page)).toHaveCount(0)

  await askButton(page).click()
  await expect(asked(page)).toHaveText(["Another question"])
  await expect(answerHeadings(page)).toBeAttached()
})

test("opened evidence scrolls into view without losing its claim", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 640 })
  await askQuestion(page, answers.answer)
  await page.getByRole("button", { name: "Source 2, Upper-Level Elective Courses", exact: true }).click()
  await expect(page.locator(".evidence-panel")).toHaveCSS("opacity", "1")
  await expect
    .poll(() =>
      page.evaluate(() => {
        const point = document.querySelector(".points li")!.getBoundingClientRect()
        const bar = document.querySelector(".masthead")!.getBoundingClientRect()
        const box = document.querySelector(".ask-tray")!.getBoundingClientRect()
        return point.top >= bar.bottom && point.bottom <= box.top
      }),
    )
    .toBe(true)
})

test("nothing covers the answer on a phone held sideways", async ({ page }) => {
  await page.setViewportSize({ width: 740, height: 360 })
  await askQuestion(page, answers.answer)
  const claim = page.locator(".lead")
  await expect(claim).toBeInViewport({ ratio: 1 })
  const point = page.locator(".points li")
  await page.locator(".citation button").last().click()
  await expect(point.locator(".evidence-panel")).toHaveCSS("opacity", "1")
  await expect(point).toBeInViewport({ ratio: 0.95 })
  expect(await page.locator(".ask").evaluate((box) => getComputedStyle(box).position)).toBe("relative")
})

test("a shared link shows a title, a description and a picture that is really there", async ({ page, baseURL }) => {
  await page.goto("/")
  const shared = (name: string) => page.locator(`meta[property="og:${name}"]`).getAttribute("content")
  expect(await shared("title")).toContain("Ask Pitt CS")
  expect(await shared("description")).toContain("Unofficial student project")

  const picture = new URL((await shared("image")) ?? "")
  expect(picture.origin).toBe(new URL((await shared("url")) ?? "").origin)
  const icon = await page.locator('link[rel="apple-touch-icon"]').getAttribute("href")
  for (const [path, width, height] of [[picture.pathname, 1200, 630], [icon, 180, 180]] as const) {
    const response = await page.request.get(`${baseURL}${path}`)
    expect(response.headers()["content-type"]).toBe("image/png")
    const png = await response.body()
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([width, height])
  }
})

test("fonts and every other asset come from the site itself", async ({ page, baseURL }) => {
  const origins = new Set<string>()
  page.on("request", (request) => origins.add(new URL(request.url()).origin))
  await askQuestion(page, answers.sources)
  await expect(page.getByRole("heading", { name: "Closest sources" })).toBeVisible()
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready
    return ["Hanken Grotesk", "Source Serif 4", "Fraunces Pitt"].filter((name) =>
      [...document.fonts].some((font) => font.family.includes(name) && font.status === "loaded"),
    )
  })
  expect(loaded).toEqual(["Hanken Grotesk", "Source Serif 4", "Fraunces Pitt"])
  expect([...origins]).toEqual([baseURL])
})

test("every state passes axe, fits the screen and stays light on a dark device", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" })
  await page.goto("/")
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(255, 255, 255)")
  await expectAccessible(page, "idle")

  await askButton(page).click()
  await expect(page.getByText("Type a question first.")).toBeVisible()
  await expectAccessible(page, "invalid question")

  for (const [name, body] of [...Object.entries(answers), ["failure", {}] as const]) {
    await page.unroute("**/api/ask")
    await askQuestion(page, body, { status: name === "failure" ? 500 : 200 })
    await expect(page.locator(".result-content")).toBeVisible()
    const citation = page.locator(".citation button").first()
    if (await citation.count()) {
      // Pages that disagree open theirs by themselves.
      if ((await citation.getAttribute("aria-expanded")) === "false") await citation.click()
      for (const panel of await page.locator(".evidence-panel").all()) await expect(panel).toHaveCSS("opacity", "1")
    }
    if (await sourcesButton(page).count()) await sourcesButton(page).click()
    await expectAccessible(page, name)
  }
})

async function expectAccessible(page: Page, state: string) {
  // Contrast is only meaningful once every fade has finished. A panel that is about to fade in has no
  // animation yet, so its opacity and the SDK's transition markers have to be settled as well.
  await page.waitForFunction(() => {
    const fading = [
      ...document.querySelectorAll(".result-content, .section-head, .findings, .lead, .note, .sources, .useful-links, .sources-panel, .source-panel, .examples-menu, .evidence-panel, .next"),
    ]
    return (
      document.getAnimations().length === 0 &&
      !document.querySelector("[data-starting-style], [data-ending-style]") &&
      fading.every((element) => !element.checkVisibility() || getComputedStyle(element).opacity === "1")
    )
  })
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations, state).toEqual([])
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  expect(overflow, `${state} overflows sideways`).toBeLessThanOrEqual(0)
}

test("retrying an earlier turn locks competing actions, preserves focus and announces that turn", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await askQuestion(page, {}, { status: 503 })
  const retry = page.getByRole("button", { name: "Try again" })
  await expect(retry).toBeVisible()
  await page.unroute("**/api/ask")
  const second = pause()
  await mockAsk(page, answers.answer, { hold: second.hold })
  await questionBox(page).fill("Second question")
  await askButton(page).click()
  await expect(retry).toBeDisabled()
  second.release()
  await expect(answerHeadings(page)).toBeAttached()
  await page.unroute("**/api/ask")
  const retried = pause()
  await mockAsk(page, answers.partial, { hold: retried.hold })
  await retry.press("Enter")
  const status = page.locator(".app > [role=status]")
  await expect(status).toHaveText("Checking Pitt pages")
  await expect(page.getByRole("article").first()).toBeFocused()
  await expect(suggestions(page)).toHaveCount(0)
  await expect(askButton(page)).toHaveAttribute("aria-disabled", "true")
  retried.release()
  await expect(status).toHaveText("Partial answer, 1 source")
  await expect(page.getByRole("article").first()).toBeFocused()
  await expect(suggestions(page)).toHaveCount(2)
  await expect(asked(page)).toHaveText([QUESTION, "Second question"])
})

test("no-match navigation deduplicates pages, related links and advising", async ({ page }) => {
  const first = answers.no_match_with_links.sources[0]!
  await askQuestion(page, {
    ...answers.no_match_with_links,
    sources: [{ ...first, links: [{ label: "Schedule", url: first.url }] }, { ...first, id: "second" }],
  })
  await expect(page.getByRole("list", { name: "Useful links" }).getByRole("link")).toHaveCount(2)
})

test("ambiguous questions do not promote a calendar match to a deadline", async ({ page }) => {
  await mockAsk(page, { ...answers.sources, sources: [...answers.sources.sources].reverse() })
  await page.goto("/")
  await questionBox(page).fill("When is my withdrawal deadline?")
  await askButton(page).click()
  await expect(page.getByRole("heading", { name: "Closest sources" })).toBeVisible()
  await expect(page.locator(".dates")).toHaveCount(0)
  await expect(page.locator(".passage").first()).toContainText("3/19/2027")
})
