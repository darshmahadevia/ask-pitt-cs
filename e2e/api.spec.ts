import { execFileSync } from "node:child_process"
import { existsSync } from "node:fs"
import { expect, type Page, test } from "@playwright/test"
import { EXAMPLES } from "../src/content"

const python = existsSync(".venv/bin/python") ? ".venv/bin/python" : "python"

/** Answers from the real API, run in Python without a network. */
async function useApi(page: Page, ...args: string[]) {
  await page.route("**/api/ask", (route) => {
    const body = execFileSync(python, ["-m", "e2e.api_fixture", ...args], { input: route.request().postData()! })
    return route.fulfill({ contentType: "application/json", body })
  })
}

for (const generated of [false, true]) {
  test(`FastAPI to UI with ${generated ? "a model fixture" : "no key"}`, async ({ page }) => {
    const violations: string[] = []
    page.on("console", (message) => {
      if (/Content Security Policy/i.test(message.text())) violations.push(message.text())
    })
    await useApi(page, ...(generated ? ["generated"] : []))
    const response = await page.goto("/")
    expect(response?.headers()["content-security-policy"]).toContain("frame-ancestors 'none'")
    await page.getByRole("button", { name: "Examples", exact: true }).click()
    await page.getByRole("menuitem", { name: EXAMPLES[2].question }).click()
    await expect(page.locator(".dates")).toContainText("March 19, 2027")
    await expect(page.locator(".dates")).toContainText("Friday")
    if (generated) {
      await page.getByRole("button", { name: /^Source 1,/ }).first().click()
      await expect(page.getByRole("heading", { name: "Partial answer" })).toBeVisible()
    } else {
      await expect(page.getByRole("heading", { name: "Closest sources" })).toBeVisible()
    }
    await expect(page.locator(".passage", { hasText: "Begins: 3/19/2027" }).first()).toBeVisible()
    expect(violations).toEqual([])
  })
}

test("without an answer, the closest passage opens instead of another event's date", async ({ page }) => {
  await useApi(page)
  await page.goto("/")
  await page.getByRole("textbox", { name: "Your question" }).fill("How do I appeal a time conflict in Spring 2027?")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("heading", { name: "Closest sources" })).toBeVisible()
  await expect(page.locator(".source-trigger").first()).toHaveAttribute("aria-expanded", "true")
  await expect(page.locator(".source-trigger").first()).toContainText("Course Time Conflict")
  await expect(page.locator(".dates")).toHaveCount(0)
})
