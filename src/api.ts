export const MAX_QUESTION_LENGTH = 500

const REQUEST_TIMEOUT_MS = 30_000

const MODES = ["answer", "partial", "conflict", "sources", "no_match"] as const
const REASONS = ["unavailable", "limit", "invalid", "insufficient"] as const

export type Mode = (typeof MODES)[number]
export type Reason = (typeof REASONS)[number]

export type Claim = {
  text: string
  source_ids: string[]
}

export type SourceLink = {
  label: string
  url: string
}

export type Source = {
  id: string
  title: string
  section: string
  text: string
  url: string
  /** ISO date, YYYY-MM-DD. */
  checked: string
  period: string | null
  links: SourceLink[]
}

export type Answer = {
  mode: Mode
  claims: Claim[]
  sources: Source[]
  reason: Reason | null
}

export type Failure = "offline" | "timeout" | "busy" | "rejected" | "server"

export type AskResult = { ok: true; answer: Answer } | { ok: false; failure: Failure }

export async function ask(question: string, signal?: AbortSignal): Promise<AskResult> {
  try {
    const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS)
    const response = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    })
    if (!response.ok) return { ok: false, failure: failureForStatus(response.status) }
    return { ok: true, answer: parseAnswer(await response.json()) }
  } catch (error) {
    return { ok: false, failure: failureForError(error) }
  }
}

function failureForStatus(status: number): Failure {
  if (status === 429) return "busy"
  if (status === 400 || status === 413 || status === 422) return "rejected"
  return "server"
}

function failureForError(error: unknown): Failure {
  if (error instanceof DOMException && error.name === "TimeoutError") return "timeout"
  return navigator.onLine ? "server" : "offline"
}

/** Counts code points, as the API does, so an emoji is one character on both sides. */
export function questionLength(question: string): number {
  return [...question].length
}

/** Throws when the payload breaks the contract, so an unsupported claim is never shown as supported. */
export function parseAnswer(payload: unknown): Answer {
  const body = record(payload)
  const sources = list(body.sources).map(parseSource)
  const knownIds = new Set(sources.map((source) => source.id))
  const claims = list(body.claims).map(parseClaim)
  const mode = oneOf(MODES, body.mode)
  if (knownIds.size !== sources.length) throw new TypeError("Duplicate source ID")
  if (mode !== "no_match" && !sources.length) throw new TypeError("Missing evidence")
  const written = mode !== "no_match" && mode !== "sources"
  if (written !== (claims.length > 0)) throw new TypeError("Claims do not match the answer mode")
  if (claims.some((claim) => claim.source_ids.some((id) => !knownIds.has(id)))) {
    throw new TypeError("A claim cites a source that was not returned")
  }
  return {
    mode,
    claims,
    sources,
    reason: body.reason == null ? null : oneOf(REASONS, body.reason),
  }
}

function parseClaim(value: unknown): Claim {
  const claim = record(value)
  const ids = list(claim.source_ids).map(text)
  if (!ids.length || new Set(ids).size !== ids.length) throw new TypeError("Invalid citations")
  return { text: text(claim.text), source_ids: ids }
}

function parseSource(value: unknown): Source {
  const source = record(value)
  return {
    id: text(source.id),
    title: text(source.title),
    section: text(source.section),
    text: text(source.text),
    url: webUrl(source.url),
    checked: text(source.checked),
    period: source.period == null ? null : text(source.period),
    links: list(source.links).map(parseLink),
  }
}

function parseLink(value: unknown): SourceLink {
  const link = record(value)
  return { label: text(link.label), url: webUrl(link.url) }
}

function record(value: unknown): Record<string, unknown> {
  if (typeof value !== "object" || value === null) throw new TypeError("Expected an object")
  return value as Record<string, unknown>
}

function list(value: unknown): unknown[] {
  if (!Array.isArray(value)) throw new TypeError("Expected a list")
  return value
}

function text(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) throw new TypeError("Expected text")
  return value
}

function webUrl(value: unknown): string {
  const url = text(value)
  if (!/^https:\/\/[^/\s\\]/i.test(url) || /[\s\\]/.test(url)) throw new TypeError("Expected an HTTPS address")
  const parsed = new URL(url)
  if (!parsed.hostname || parsed.username || parsed.password) throw new TypeError("Invalid web address")
  return url
}

function oneOf<T extends string>(allowed: readonly T[], value: unknown): T {
  const match = allowed.find((option) => option === value)
  if (match === undefined) throw new TypeError(`Unexpected value: ${String(value)}`)
  return match
}
