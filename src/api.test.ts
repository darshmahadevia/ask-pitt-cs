import { afterEach, expect, test, vi } from "vitest"
import { ask, parseAnswer, questionLength } from "./api"

const source = {
  id: "a",
  title: "CS major",
  section: "Capstone",
  text: "Complete a capstone.",
  url: "https://www.sci.pitt.edu/",
  checked: "2026-12-24",
  period: null,
  links: [],
}
const answer = {
  mode: "answer",
  claims: [{ text: "Yes.", source_ids: ["a"] }],
  sources: [source],
  reason: null,
}

afterEach(() => vi.unstubAllGlobals())

function respond(response: () => Promise<Response>) {
  const fetch = vi.fn<typeof globalThis.fetch>(response)
  vi.stubGlobal("fetch", fetch)
  vi.stubGlobal("navigator", { onLine: true })
  return fetch
}

test("posts the question and returns the parsed answer", async () => {
  const fetch = respond(async () => Response.json(answer))
  expect(await ask("Capstone?")).toEqual({ ok: true, answer })
  expect(fetch.mock.calls[0]?.[0]).toBe("/api/ask")
  expect(fetch.mock.calls[0]?.[1]).toMatchObject({ method: "POST", body: '{"question":"Capstone?"}' })
})

test.each([
  [429, "busy"],
  [422, "rejected"],
  [500, "server"],
])("maps HTTP %i to %s", async (status, failure) => {
  respond(async () => new Response("{}", { status }))
  expect(await ask("Capstone?")).toEqual({ ok: false, failure })
})

test("tells a timeout, a lost connection and a broken reply apart", async () => {
  respond(async () => Promise.reject(new DOMException("", "TimeoutError")))
  expect(await ask("Capstone?")).toEqual({ ok: false, failure: "timeout" })

  respond(async () => new Response("<html>"))
  expect(await ask("Capstone?")).toEqual({ ok: false, failure: "server" })

  respond(async () => Promise.reject(new TypeError("Failed to fetch")))
  vi.stubGlobal("navigator", { onLine: false })
  expect(await ask("Capstone?")).toEqual({ ok: false, failure: "offline" })
})

test.each([
  ["a claim citing a missing source", { ...answer, claims: [{ text: "Yes", source_ids: ["b"] }] }],
  ["an unknown mode", { ...answer, mode: "guess" }],
  ["a script link", { ...answer, sources: [{ ...source, url: "javascript:alert(1)" }] }],
  ["missing claims", { ...answer, claims: undefined }],
])("rejects %s", (_, payload) => {
  expect(() => parseAnswer(payload)).toThrow(TypeError)
})

test("counts an emoji as one character", () => {
  expect(questionLength("Hi 👋")).toBe(4)
})

test.each([
  ["an empty answer", { ...answer, claims: [] }],
  ["a blank claim", { ...answer, claims: [{ text: " ", source_ids: ["a"] }] }],
  ["a claim without citations", { ...answer, claims: [{ text: "Yes", source_ids: [] }] }],
  ["a repeated citation", { ...answer, claims: [{ text: "Yes", source_ids: ["a", "a"] }] }],
  ["duplicate sources", { ...answer, sources: [source, source] }],
  ["empty evidence", { ...answer, mode: "sources", claims: [], sources: [] }],
  ["a claim on a fallback", { ...answer, mode: "no_match" }],
  ["an empty hostname", { ...answer, sources: [{ ...source, url: "https://" }] }],
  ["an invalid related link", { ...answer, sources: [{ ...source, links: [{ url: "https://a b", label: "Page" }] }] }],
])("rejects %s at the API boundary", (_, payload) => {
  expect(() => parseAnswer(payload)).toThrow(TypeError)
})
