import { useRef, useState } from "react"
import { Cathedral } from "./components/Cathedral"
import { Examples } from "./components/Examples"
import { QuestionForm } from "./components/QuestionForm"
import { Result } from "./components/Result"
import { useAsk } from "./useAsk"

export function App() {
  const [draft, setDraft] = useState("")
  const { state, submit } = useAsk()
  const questionRef = useRef<HTMLTextAreaElement>(null)

  function submitDraft(question: string) {
    window.scrollTo({ top: 0 })
    void submit(question)
  }

  function fillExample(question: string) {
    setDraft(question)
    window.scrollTo({ top: 0 })
    questionRef.current?.focus({ preventScroll: true })
  }

  return (
    <>
      <header className="hero" data-asked={state.status !== "idle" || undefined}>
        <div className="page">
          <div className="masthead">
            <h1>Ask Pitt CS</h1>
            <p>Unofficial student project</p>
          </div>
          <div className="pitch">
            <div>
              <p>Pitt CS answers you can check.</p>
              <Cathedral />
            </div>
          </div>
          <QuestionForm
            ref={questionRef}
            draft={draft}
            onDraftChange={setDraft}
            onSubmit={submitDraft}
            pending={state.status === "loading"}
          />
        </div>
      </header>
      <main className="page">
        <Result state={state} draft={draft} onRetry={submitDraft} />
        <Examples asked={state.status !== "idle"} onPick={fillExample} />
      </main>
      <footer className="page">
        <p>
          Not affiliated with the University of Pittsburgh. For approvals and exceptions, ask your advisor.
        </p>
      </footer>
    </>
  )
}
