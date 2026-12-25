import AxeBuilder from "@axe-core/playwright"
import { expect, type Page, test } from "@playwright/test"
import { EXAMPLES } from "../src/content"
import { answers, mockAsk } from "./fixtures"

const QUESTION = EXAMPLES[0]

const questionBox = (page: Page) => page.getByRole("textbox", { name: "Your question" })
const askButton = (page: Page) => page.getByRole("button", { name: "Ask", exact: true })
const moreToggle = (page: Page) => page.getByRole("button", { name: "Ask something else" })
const examples = (page: Page) => page.locator(".examples button")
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
  await moreToggle(page).click()
  await expect(examples(page).first()).toBeVisible()
  const controls = page.locator(".ask-button, .source-trigger, .source-panel:visible a, .more-trigger, .examples button")
  for (const control of await controls.all()) {
    expect((await control.boundingBox())?.height, await control.innerText()).toBeGreaterThanOrEqual(44)
  }
})

for (const fonts of ["site", "fallback"] as const) {
  test(`enlarged text in ${fonts} fonts reflows without overflowing or meeting the tower`, async ({ page }) => {
    if (fonts === "fallback") await page.route("**/*.woff2", (route) => route.abort())
    await page.goto("/")
    for (const width of [320, 360, 390, 512, 640, 768, 960, 1024, 1280, 1920]) {
      await page.setViewportSize({ width, height: 844 })
      for (const scale of [100, 125, 150, 200]) {
        const problems = await page.evaluate((percent) => {
          document.documentElement.style.fontSize = `${percent}%`
          const headline = document.createRange()
          headline.selectNodeContents(document.querySelector(".pitch")!)
          const headlineEnd = Math.max(...[...headline.getClientRects()].map((line) => line.right))
          const tower = document.querySelector(".cathedral")!.getBoundingClientRect()
          const text = [...document.querySelectorAll("h1, h2, .pitch, .examples button, .coverage, .privacy")]
          return {
            sideways: document.documentElement.scrollWidth > innerWidth,
            clipped: text.filter((element) => element.scrollWidth > element.clientWidth + 1).map((e) => e.textContent),
            covered: tower.width > 0 && headlineEnd > tower.left,
          }
        }, scale)
        expect(problems, `${width}px at ${scale}%`).toEqual({ sideways: false, clipped: [], covered: false })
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

test("examples are open on a first visit and survive a rejected question", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { name: "Start with an example" })).toBeVisible()
  await expect(examples(page)).toHaveCount(EXAMPLES.length)
  await askButton(page).click()
  await expect(page.getByText("Type a question first.")).toBeVisible()
  await expect(examples(page).first()).toBeVisible()
  await expect(moreToggle(page)).toHaveCount(0)
})

test("examples fold away while loading and stay folded with the result", async ({ page }) => {
  let release = () => {}
  const hold = new Promise<void>((resolve) => {
    release = resolve
  })
  await askQuestion(page, answers.answer, { hold })
  const expectFolded = async () => {
    await expect(moreToggle(page)).toHaveAttribute("aria-expanded", "false")
    await expect(examples(page).first()).toBeHidden()
    await expect(page.getByText("Covers public pages")).toBeHidden()
  }
  await expect(page.getByText("Checking pages")).toBeVisible()
  await expectFolded()
  release()
  await expect(page.getByRole("heading", { name: "Answer" })).toBeVisible()
  await expectFolded()

  await page.unroute("**/api/ask")
  await mockAsk(page, {}, { status: 500 })
  await askButton(page).click()
  await expect(page.getByRole("heading", { name: "Couldn't answer" })).toBeVisible()
  await expectFolded()
})

test("picking another example by keyboard fills the box, folds the list and keeps the sources", async ({ page }) => {
  await askQuestion(page, answers.answer)
  await expect(sourceToggle(page, /Capstone Course/)).toBeVisible()
  let requests = 0
  page.on("request", (request) => {
    if (request.url().endsWith("/api/ask")) requests += 1
  })

  await moreToggle(page).focus()
  await page.keyboard.press("Enter")
  await expect(moreToggle(page)).toHaveAttribute("aria-expanded", "true")
  await expect(page.getByText("Covers public pages")).toBeVisible()
  await expect(examples(page)).toHaveCount(EXAMPLES.length - 1)
  await expect(page.locator(".examples").getByText(QUESTION)).toHaveCount(0)

  await page.keyboard.press("Tab")
  await expect(examples(page).first()).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(questionBox(page)).toHaveValue(EXAMPLES[1])
  await expect(questionBox(page)).toBeFocused()
  await expect(moreToggle(page)).toHaveAttribute("aria-expanded", "false")
  await expect(page.getByText(`You asked ${QUESTION}`)).toBeVisible()
  await expect(sourceToggle(page, /Capstone Course/)).toBeVisible()
  expect(requests).toBe(0)
})

test("the site name starts over, even while an answer is on its way", async ({ page }) => {
  let release = () => {}
  const hold = new Promise<void>((resolve) => {
    release = resolve
  })
  await askQuestion(page, answers.answer, { hold })
  await expect(page.getByText("Checking pages")).toBeVisible()
  await page.getByRole("button", { name: "Ask Pitt CS, start over" }).click()
  await expect(page.getByRole("heading", { name: "Start with an example" })).toBeVisible()
  await expect(questionBox(page)).toHaveValue("")

  const answered = page.waitForResponse("**/api/ask")
  release()
  await answered
  await questionBox(page).fill("Another question")
  await expect(page.getByRole("heading", { name: "Answer" })).toHaveCount(0)

  await askButton(page).click()
  await expect(page.getByRole("heading", { name: "Answer" })).toBeVisible()
})

test("a cited source scrolls fully into view as it opens", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 640 })
  await askQuestion(page, answers.answer)
  await page.getByRole("button", { name: "Source 2, Upper-Level Elective Courses", exact: true }).click()
  await expect(page.locator("#source-2 .source-panel")).toHaveCSS("opacity", "1")
  await expect(page.locator("#source-2")).toBeInViewport({ ratio: 1 })
})

test("asking the same question again folds the reopened list", async ({ page }) => {
  await askQuestion(page, answers.answer)
  await expect(page.getByRole("heading", { name: "Answer" })).toBeVisible()
  await moreToggle(page).click()
  await expect(moreToggle(page)).toHaveAttribute("aria-expanded", "true")
  await askButton(page).click()
  await expect(moreToggle(page)).toHaveAttribute("aria-expanded", "false")
  await expect(page.getByRole("heading", { name: "Answer" })).toBeVisible()
  await expect(moreToggle(page)).toHaveAttribute("aria-expanded", "false")
})

test("fonts and every other asset come from the site itself", async ({ page, baseURL }) => {
  const origins = new Set<string>()
  page.on("request", (request) => origins.add(new URL(request.url()).origin))
  await askQuestion(page, answers.sources)
  await expect(page.getByRole("heading", { name: "Sources only" })).toBeVisible()
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready
    return ["Texturina", "Schibsted Grotesk", "Source Serif 4"].filter((name) =>
      [...document.fonts].some((font) => font.family.includes(name) && font.status === "loaded"),
    )
  })
  expect(loaded).toEqual(["Texturina", "Schibsted Grotesk", "Source Serif 4"])
  expect([...origins]).toEqual([baseURL])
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
      if (await citation.count()) {
        await citation.click()
        await expect(page.locator("[data-cited] .source-panel")).toHaveCSS("opacity", "1")
      }
      await expectAccessible(page, name)
      await moreToggle(page).click()
      await expect(moreToggle(page)).toHaveAttribute("aria-expanded", "true")
      await expect(page.locator(".more-panel")).toHaveCSS("opacity", "1")
      await expect(page.locator(".coverage")).toBeVisible()
      await expectAccessible(page, `${name} with examples open`)
    }
  })
}

async function expectAccessible(page: Page, state: string) {
  // Contrast is only meaningful once every fade has finished. A panel that is about to fade in has no
  // animation yet, so its opacity and the SDK's transition markers have to be settled as well.
  await page.waitForFunction(() => {
    const fading = [
      ...document.querySelectorAll(".section-title, .claim, .lead, .note, .sources, .source-panel, .more-panel"),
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
