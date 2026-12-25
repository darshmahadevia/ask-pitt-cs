import { useRef, useState } from "react"
import { Cathedral } from "./components/Cathedral"
import { MoreExamples, StarterExamples } from "./components/Examples"
import { QuestionForm } from "./components/QuestionForm"
import { Result } from "./components/Result"
import { useAsk } from "./useAsk"

export function App() {
  const [draft, setDraft] = useState("")
  const { state, submit } = useAsk()
  const [examplesOpen, setExamplesOpen] = useState(false)
  const questionRef = useRef<HTMLTextAreaElement>(null)

  function submitDraft(question: string) {
    setExamplesOpen(false)
    window.scrollTo({ top: 0 })
    void submit(question)
  }

  function fillExample(question: string) {
    setDraft(question)
    setExamplesOpen(false)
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
          <p className="pitch">Pitt CS answers you can check.</p>
          <Cathedral />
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
        {state.status === "idle" ? (
          <StarterExamples onPick={fillExample} />
        ) : (
          <MoreExamples
            open={examplesOpen}
            onOpenChange={setExamplesOpen}
            askedQuestion={state.question}
            onPick={fillExample}
          />
        )}
      </main>
      <footer className="page">
        <p>
          Not affiliated with the University of Pittsburgh. For approvals and exceptions, ask your advisor.
        </p>
      </footer>
    </>
  )
}
