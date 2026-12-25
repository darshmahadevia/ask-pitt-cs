import { useRef, useState } from "react"
import { Cathedral } from "./components/Cathedral"
import { MoreExamples, StarterExamples } from "./components/Examples"
import { QuestionForm } from "./components/QuestionForm"
import { Result } from "./components/Result"
import { morph } from "./motion"
import { useAsk } from "./useAsk"

export function App() {
  const [draft, setDraft] = useState("")
  const { state, submit, reset } = useAsk()
  const [examplesOpen, setExamplesOpen] = useState(false)
  const questionRef = useRef<HTMLTextAreaElement>(null)
  const asked = state.status !== "idle"

  function returnToTop() {
    setExamplesOpen(false)
    window.scrollTo({ top: 0, behavior: "instant" })
  }

  function submitDraft(question: string) {
    void submit(question, returnToTop)
  }

  function startOver() {
    reset(() => {
      setDraft("")
      returnToTop()
    })
    // On phones this would raise the keyboard over the first screen.
    if (matchMedia("(pointer: fine)").matches) questionRef.current?.focus({ preventScroll: true })
  }

  /** The example's own words travel up into the question box. */
  function fillExample(question: string, row: HTMLElement) {
    const box = questionRef.current
    if (!box) return
    box.focus({ preventScroll: true })
    row.style.viewTransitionName = "question"
    box.style.viewTransitionName = "none"
    void morph(() => {
      row.style.viewTransitionName = ""
      box.style.viewTransitionName = ""
      setDraft(question)
      returnToTop()
    })
  }

  return (
    <>
      <header className="hero" data-asked={asked || undefined}>
        <div className="page">
          <div className="masthead">
            <h1>
              {asked ? (
                <button type="button" className="home" aria-label="Ask Pitt CS, start over" onClick={startOver}>
                  Ask Pitt CS
                </button>
              ) : (
                "Ask Pitt CS"
              )}
            </h1>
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
