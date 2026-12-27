export const MAX_QUESTION_LENGTH = 500

const REQUEST_TIMEOUT_MS = 30_000

export type Mode = "answer" | "partial" | "conflict" | "sources" | "no_match"
export type Reason = "unavailable" | "limit" | "invalid" | "insufficient"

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

export async function ask(question: string, signal: AbortSignal): Promise<AskResult> {
  try {
    const response = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
      signal: AbortSignal.any([signal, AbortSignal.timeout(REQUEST_TIMEOUT_MS)]),
    })
    if (!response.ok) return { ok: false, failure: failureForStatus(response.status) }
    return { ok: true, answer: (await response.json()) as Answer }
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
