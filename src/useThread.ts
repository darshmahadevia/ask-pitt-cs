import { useRef, useState } from "react"
import { ask, type Answer, type Failure } from "./api"

export type Turn = { id: number; question: string } & (
  | { status: "loading" }
  | { status: "answered"; answer: Answer }
  | { status: "failed"; failure: Failure }
)

/** Applies a change to the screen, and resolves once it has settled. */
type Show = (commit: () => void) => Promise<void>

/** Long enough to see that pages were checked, so a quick answer arrives instead of flashing up. */
const SHORTEST_SEARCH_MS = 300

/** The questions asked on this visit. Each one is answered on its own, and nothing is stored. */
export function useThread() {
  const [turns, setTurns] = useState<Turn[]>([])
  const [nextId, setNextId] = useState(1)
  const [activeId, setActiveId] = useState<number | null>(null)
  const inFlight = useRef<AbortController | null>(null)
  const active = turns.find((turn) => turn.id === activeId)

  async function answer({ id, question }: Pick<Turn, "id" | "question">, show: Show) {
    if (inFlight.current) return
    const request = new AbortController()
    inFlight.current = request

    const replace = (turn: Turn) =>
      setTurns((all) => (all.some((t) => t.id === id) ? all.map((t) => (t.id === id ? turn : t)) : [...all, turn]))

    const shown = show(() => {
      if (inFlight.current !== request) return
      setActiveId(id)
      setNextId((next) => Math.max(next, id + 1))
      replace({ id, question, status: "loading" })
    })
    // A quick answer waits for the page to finish moving instead of cutting it off.
    const [result] = await Promise.all([ask(question, request.signal), shown.then(() => wait(SHORTEST_SEARCH_MS))])
    if (inFlight.current !== request) return
    inFlight.current = null
    replace(
      result.ok
        ? { id, question, status: "answered", answer: result.answer }
        : { id, question, status: "failed", failure: result.failure },
    )
  }

  /** Clears the thread and ignores any answer still on its way. */
  function reset(show: Show) {
    inFlight.current?.abort()
    inFlight.current = null
    void show(() => {
      setActiveId(null)
      setTurns([])
    })
  }

  return { turns, active, nextId, answer, reset }
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
