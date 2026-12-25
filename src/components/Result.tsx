import { Button } from "@ui-sdk/react/button"
import { FAILURE_MESSAGES, MODE_TITLES } from "../content"
import type { AskState } from "../useAsk"
import { AnswerView } from "./AnswerView"
import { ResultSection } from "./ResultSection"

type ResultProps = {
  state: AskState
  draft: string
  onRetry: (question: string) => void
}

export function Result({ state, draft, onRetry }: ResultProps) {
  return (
    <div className="result" data-status={state.status} aria-busy={state.status === "loading"}>
      <p role="status" className="visually-hidden">
        {announcement(state)}
      </p>
      {state.status === "loading" && <Placeholder />}
      {(state.status === "answered" || state.status === "failed") && (
        <div className="result-content">
          {draft.trim() !== state.question && (
            <div className="asked-question">
              <p>
                <span>You asked</span> {state.question}
              </p>
            </div>
          )}
          {state.status === "answered" ? (
            <AnswerView answer={state.answer} />
          ) : (
            <ResultSection title="Couldn't answer">
              <p className="lead">{FAILURE_MESSAGES[state.failure]}</p>
              <Button className="retry" onClick={() => onRetry(state.question)}>
                Try again
              </Button>
            </ResultSection>
          )}
        </div>
      )}
    </div>
  )
}

/** The shape of an answer, whose citations light up in turn while its pages are searched. */
function Placeholder() {
  return (
    <div className="placeholder" aria-hidden="true">
      <ResultSection title="Checking pages" headingLevel="p">
        <div className="placeholder-lines">
          <i className="marker" />
          <i className="marker" />
          <i className="marker" />
        </div>
      </ResultSection>
    </div>
  )
}

function announcement(state: AskState): string {
  switch (state.status) {
    case "idle":
      return ""
    case "loading":
      return "Checking Pitt pages"
    case "failed":
      return FAILURE_MESSAGES[state.failure]
    case "answered": {
      const count = state.answer.sources.length
      const sources = count === 1 ? "1 source" : `${count} sources`
      return `${MODE_TITLES[state.answer.mode]}, ${count === 0 ? "no sources" : sources}`
    }
  }
}
