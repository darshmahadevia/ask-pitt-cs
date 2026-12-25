import { useRef, useState } from "react"
import { ask, type Answer, type Failure } from "./api"
import { morph } from "./motion"

export type AskState =
  | { status: "idle" }
  | { status: "loading"; question: string }
  | { status: "answered"; question: string; answer: Answer }
  | { status: "failed"; question: string; failure: Failure }

export function useAsk() {
  const [state, setState] = useState<AskState>({ status: "idle" })
  const current = useRef<symbol | null>(null)

  /** `alongside` runs with the change to loading, so everything on screen moves together. */
  async function submit(question: string, alongside: () => void) {
    if (current.current) return
    const request = Symbol(question)
    current.current = request

    const shown = morph(() => {
      alongside()
      setState({ status: "loading", question })
    })
    // A quick answer waits for the page to finish moving instead of cutting it off.
    const [result] = await Promise.all([ask(question), shown])
    if (current.current !== request) return
    current.current = null

    await morph(() =>
      setState(
        result.ok
          ? { status: "answered", question, answer: result.answer }
          : { status: "failed", question, failure: result.failure },
      ),
    )
  }

  /** Returns to the first screen and ignores any answer still on its way. */
  function reset(alongside: () => void) {
    current.current = null
    void morph(() => {
      alongside()
      setState({ status: "idle" })
    })
  }

  return { state, submit, reset }
}
