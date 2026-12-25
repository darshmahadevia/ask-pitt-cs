import { useState } from "react"
import { ask, type Answer, type Failure } from "./api"

export type AskState =
  | { status: "idle" }
  | { status: "loading"; question: string }
  | { status: "answered"; question: string; answer: Answer }
  | { status: "failed"; question: string; failure: Failure }

export function useAsk() {
  const [state, setState] = useState<AskState>({ status: "idle" })

  async function submit(question: string) {
    if (state.status === "loading") return
    setState({ status: "loading", question })
    const result = await ask(question)
    setState(
      result.ok
        ? { status: "answered", question, answer: result.answer }
        : { status: "failed", question, failure: result.failure },
    )
  }

  return { state, submit }
}
