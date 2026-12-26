import { execFileSync } from "node:child_process"
import { existsSync } from "node:fs"
import { expect, test } from "@playwright/test"

const python = existsSync(".venv/bin/python") ? ".venv/bin/python" : "python"

for (const generated of [false, true]) {
  test(`FastAPI to UI with ${generated ? "a model fixture" : "no key"}`, async ({ page }) => {
    const violations: string[] = []
    page.on("console", (message) => {
      if (/Content Security Policy/i.test(message.text())) violations.push(message.text())
    })
    await page.route("**/api/ask", (route) => {
      const body = execFileSync(python, ["-m", "e2e.api_fixture", ...(generated ? ["generated"] : [])], {
        input: route.request().postData()!,
        env: { ...process.env, GROQ_API_KEY: "" },
      })
      return route.fulfill({ contentType: "application/json", body })
    })
    const response = await page.goto("/")
    expect(response?.headers()["content-security-policy"]).toContain("frame-ancestors 'none'")
    await page.getByRole("button", { name: /^How to withdraw/ }).click()
    await expect(page.locator(".dates")).toContainText("Friday, March 19, 2027")
    if (generated) {
      await page.getByRole("button", { name: /^Source 1,/ }).first().click()
      await expect(page.getByRole("heading", { name: "Partial answer" })).toBeVisible()
    } else {
      await expect(page.getByRole("heading", { name: "Sources only" })).toBeVisible()
    }
    await expect(page.locator(".passage", { hasText: "Begins: 3/19/2027" }).first()).toBeVisible()
    expect(violations).toEqual([])
  })
}
