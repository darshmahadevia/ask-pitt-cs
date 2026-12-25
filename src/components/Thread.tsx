import { Button } from "@ui-sdk/react/button"
import { type CSSProperties, type ReactNode, useId } from "react"
import { FAILURE_MESSAGES } from "../content"
import { keepTogether } from "../format"
import type { Turn } from "../useThread"
import { AnswerView } from "./AnswerView"
import { type AskExample, Examples } from "./Examples"
import { ResultSection } from "./ResultSection"

type ThreadProps = {
  turns: Turn[]
  onRetry: (turn: Turn) => void
  onAsk: AskExample
}

export function Thread({ turns, onRetry, onAsk }: ThreadProps) {
  const settled = turns.at(-1)?.status !== "loading"
  return (
    <div className="thread">
      {turns.map((turn) => (
        <TurnView key={turn.id} turn={turn} onRetry={onRetry}>
          {settled && turn === turns.at(-1) && (
            <div className="next">
              <Examples asked={turns.map(({ question }) => question)} limit={3} onAsk={onAsk} />
            </div>
          )}
        </TurnView>
      ))}
    </div>
  )
}

type TurnViewProps = {
  turn: Turn
  onRetry: (turn: Turn) => void
  children: ReactNode
}

function TurnView({ turn, onRetry, children }: TurnViewProps) {
  const questionId = useId()
  return (
    <article className="turn" id={`turn-${turn.id}`} aria-labelledby={questionId}>
      <h2 className="bubble" id={questionId} style={named(`bubble-${turn.id}`)}>
        {keepTogether(turn.question)}
      </h2>
      <div className="response" style={named(`response-${turn.id}`)} aria-busy={turn.status === "loading"}>
        <Searching done={turn.status !== "loading"} />
        {turn.status === "answered" && (
          <div className="result-content">
            <AnswerView turnId={turn.id} question={turn.question} answer={turn.answer} />
          </div>
        )}
        {turn.status === "failed" && (
          <div className="result-content">
            <ResultSection title="Couldn't answer">
              <p className="lead">{FAILURE_MESSAGES[turn.failure]}</p>
              <Button className="retry" onClick={() => onRetry(turn)}>
                Try again
              </Button>
            </ResultSection>
          </div>
        )}
        {children}
      </div>
    </article>
  )
}

/** The citations an answer will carry, lighting up in turn while its pages are searched. */
function Searching({ done }: { done: boolean }) {
  return (
    <p className="searching" data-done={done || undefined} aria-hidden="true">
      <i className="marker" />
      <i className="marker" />
      <i className="marker" />
      <span>Checking pages</span>
    </p>
  )
}

const named = (name: string) => ({ viewTransitionName: name }) as CSSProperties
