import AxeBuilder from "@axe-core/playwright"
import { expect, type Page, test } from "@playwright/test"
import { EXAMPLES } from "../src/content"
import { answers, mockAsk } from "./fixtures"

const QUESTION = EXAMPLES[0].question

const questionBox = (page: Page) => page.getByRole("textbox", { name: "Your question" })
const askButton = (page: Page) => page.getByRole("button", { name: "Ask", exact: true })
const sourceToggle = (page: Page, name: RegExp) => page.getByRole("heading", { level: 3 }).getByRole("button", { name })

async function askQuestion(page: Page, body: unknown, options?: Parameters<typeof mockAsk>[2]) {
  await mockAsk(page, body, options)
  await page.goto("/")
  await questionBox(page).fill(QUESTION)
  await askButton(page).click()
}

test("an example fills the box and waits for the student to ask", async ({ page }) => {
  let requests = 0
  await page.route("**/api/ask", (route) => {
    requests += 1
    return route.fulfill({ json: answers.answer })
  })
  await page.goto("/")
  await expect(page.getByText("Leave out names, student IDs and private records.")).toBeVisible()

  await page.getByRole("button", { name: QUESTION }).click()
  await expect(questionBox(page)).toHaveValue(QUESTION)
  await expect(questionBox(page)).toBeFocused()
  expect(requests).toBe(0)

  await questionBox(page).press("Enter")
  await expect(page.getByRole("heading", { name: "Answer" })).toBeVisible()
  expect(requests).toBe(1)
})

test("citations open their own passage, stay open and take focus", async ({ page }) => {
  await askQuestion(page, answers.answer)
  const capstone = sourceToggle(page, /Capstone Course/)
  const electives = sourceToggle(page, /Upper-Level Elective Courses/)
  await expect(capstone).toHaveAttribute("aria-expanded", "false")

  const secondCitation = page.getByRole("button", { name: "Source 2, Upper-Level Elective Courses", exact: true })
  await secondCitation.click()
  await expect(electives).toBeFocused()
  await expect(page.getByText("Internships and directed studies may not be counted")).toBeVisible()

  await secondCitation.click()
  await expect(electives).toHaveAttribute("aria-expanded", "true")

  await page.getByRole("button", { name: "Source 1, Capstone Course", exact: true }).click()
  await expect(capstone).toBeFocused()
  await expect(capstone).toHaveAttribute("aria-expanded", "true")
  await expect(electives).toHaveAttribute("aria-expanded", "true")
  await expect(page.getByText("Undated, checked on Dec 24, 2026").first()).toBeVisible()
  await expect(page.locator("#source-1")).toBeInViewport()

  await capstone.press("Enter")
  await expect(capstone).toHaveAttribute("aria-expanded", "false")
})

test("sources only opens the best passage and previews the rest", async ({ page }) => {
  await askQuestion(page, answers.sources)
  await expect(page.getByRole("heading", { name: "Sources only" })).toBeVisible()
  await expect(page.getByText("Written answers are unavailable right now.")).toBeVisible()
  await expect(sourceToggle(page, /Upper-Level/)).toHaveAttribute("aria-expanded", "true")
  await expect(sourceToggle(page, /Capstone/)).toHaveAttribute("aria-expanded", "false")

  await sourceToggle(page, /Spring Term 2027/).click()
  await expect(page.getByText("Ends: 3/19/2027 Friday\nCampus: All Campuses")).toBeVisible()
  await expect(page.getByRole("link", { name: /Open page 5 of the PDF on registrar.pitt.edu/ })).toBeVisible()
  await expect(page.getByRole("link", { name: /SCI Undergraduate Forms/ })).toBeVisible()
})

test("a conflict attributes each rule and opens both passages", async ({ page }) => {
  await askQuestion(page, answers.conflict)
  await expect(page.getByRole("heading", { name: "Pages disagree" })).toBeVisible()
  await expect(page.locator(".claim-source")).toHaveText(["2026–27 Undergraduate Catalog", "SCI course listing"])
  await expect(sourceToggle(page, /Algorithms/)).toHaveAttribute("aria-expanded", "true")
  await expect(sourceToggle(page, /CS.1501 SCI course listing/)).toHaveAttribute("aria-expanded", "true")
  await expect(page.getByRole("link", { name: /SCI advising/ })).toBeVisible()
})

test("a partial answer says what to do about the rest", async ({ page }) => {
  await askQuestion(page, answers.partial)
  await expect(page.getByRole("heading", { name: "Partial answer" })).toBeVisible()
  await expect(page.getByText("Pitt's pages settle only part of this.")).toBeVisible()
})

test("no match offers a next step and any helpful pages", async ({ page }) => {
  await askQuestion(page, answers.no_match_with_links)
  await expect(page.getByText("The Pitt pages collected here don't answer this.")).toBeVisible()
  await expect(page.getByRole("link", { name: /Current sections/ })).toHaveAttribute(
    "href",
    "https://courses.sci.pitt.edu/",
  )
})

test("loading and completion are announced, and a second submit is ignored", async ({ page }) => {
  let release = () => {}
  const hold = new Promise<void>((resolve) => {
    release = resolve
  })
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
  await expect(questionBox(page)).toHaveValue(QUESTION)
})

test("a failure keeps the question and can be retried", async ({ page }) => {
  await askQuestion(page, {}, { status: 500 })
  await expect(page.getByRole("heading", { name: "Couldn't answer" })).toBeVisible()
  await expect(questionBox(page)).toHaveValue(QUESTION)

  await page.unroute("**/api/ask")
  await mockAsk(page, answers.answer)
  await page.getByRole("button", { name: "Try again" }).click()
  await expect(page.getByRole("heading", { name: "Answer" })).toBeVisible()
})

test("an answer stays tied to the question that produced it", async ({ page }) => {
  await askQuestion(page, answers.answer)
  await expect(page.getByRole("heading", { name: "Answer" })).toBeVisible()
  await expect(page.getByText("You asked")).toHaveCount(0)
  await questionBox(page).fill("What about directed study?")
  await expect(page.getByText(`You asked ${QUESTION}`)).toBeVisible()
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
  await expect(page.getByText("501 of 500 characters")).toBeVisible()

  await questionBox(page).fill("a".repeat(500))
  await expect(questionBox(page)).not.toHaveAttribute("aria-invalid", "true")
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
  await expect(page.getByText("Students must complete a capstone course.")).toBeVisible()
  await sourceToggle(page, /Capstone Course/).click()
  await expect(page.getByText("Students must complete a capstone course.")).toBeHidden()

  const seen = await page.evaluate(() => [...(window as unknown as { seenMotion: Set<string> }).seenMotion])
  expect(seen).toContain("opacity")
  expect(seen.filter((name) => !["opacity", "visibility", "background-color", "color"].includes(name))).toEqual([])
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
  const controls = page.locator(".ask-button, .source-trigger, .source-panel:visible a, .examples button")
  for (const control of await controls.all()) {
    expect((await control.boundingBox())?.height, await control.innerText()).toBeGreaterThanOrEqual(44)
  }
})

test("enlarged text reflows without scrolling sideways or meeting the tower", async ({ page }) => {
  await page.goto("/")
  for (const width of [320, 390, 640, 768, 1024, 1366]) {
    await page.setViewportSize({ width, height: 844 })
    for (const scale of [100, 125, 150, 200]) {
      const problems = await page.evaluate((percent) => {
        document.documentElement.style.fontSize = `${percent}%`
        const headline = document.createRange()
        headline.selectNodeContents(document.querySelector(".pitch p")!)
        const lines = [...headline.getClientRects()]
        const tower = document.querySelector(".cathedral")!.getBoundingClientRect()
        return {
          sideways: document.documentElement.scrollWidth > innerWidth,
          covered: tower.width > 0 && lines.some((line) => line.right > tower.left && line.bottom > tower.top),
        }
      }, scale)
      expect(problems, `${width}px at ${scale}%`).toEqual({ sideways: false, covered: false })
    }
  }
})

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

test("the question already on screen is left out of the examples", async ({ page }) => {
  await askQuestion(page, answers.answer)
  await expect(page.getByRole("heading", { name: "Ask something else" })).toBeVisible()
  await expect(page.locator(".examples button")).toHaveCount(EXAMPLES.length - 1)
  await expect(page.locator(".examples").getByText(QUESTION)).toHaveCount(0)
})

for (const colorScheme of ["light", "dark"] as const) {
  test(`every state passes axe and fits the screen in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" })
    await page.goto("/")
    await expectAccessible(page, "idle")

    await askButton(page).click()
    await expect(page.getByText("Type a question first.")).toBeVisible()
    await expectAccessible(page, "invalid question")

    for (const [name, body] of [...Object.entries(answers), ["failure", null] as const]) {
      await page.unroute("**/api/ask")
      await askQuestion(page, body)
      await expect(page.locator(".result-content")).toBeVisible()
      const citation = page.locator(".citation button").first()
      if (await citation.count()) await citation.click()
      await expectAccessible(page, name)
    }
  })
}

async function expectAccessible(page: Page, state: string) {
  // Contrast is only meaningful once a fade has finished.
  await page.waitForFunction(() => document.getAnimations().length === 0)
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations, state).toEqual([])
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  expect(overflow, `${state} overflows sideways`).toBeLessThanOrEqual(0)
}
