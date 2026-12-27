import { Button } from "@ui-sdk/react/button"
import { type ReactNode, useEffect, useId, useState } from "react"
import { FAILURE_MESSAGES } from "../content"
import { keepTogether } from "../format"
import type { Turn } from "../useThread"
import { AnswerView } from "./AnswerView"
import { Suggestions } from "./Examples"
import { ResultSection } from "./ResultSection"
import { Speaker } from "./Speaker"
import { Window } from "./Window"

type ThreadProps = {
  turns: Turn[]
  pending: boolean
  onRetry: (turn: Turn) => void
  onAsk: (question: string) => void
}

export function Thread({ turns, pending, onRetry, onAsk }: ThreadProps) {
  return (
    <div className="thread">
      {turns.map((turn) => (
        <TurnView key={turn.id} turn={turn} pending={pending} onRetry={onRetry}>
          {!pending && turn.status === "answered" && turn === turns.at(-1) && (
            <Suggestions asked={turns.map(({ question }) => question)} limit={2} onAsk={onAsk} />
          )}
        </TurnView>
      ))}
    </div>
  )
}

type TurnViewProps = {
  turn: Turn
  pending: boolean
  onRetry: (turn: Turn) => void
  children: ReactNode
}

function TurnView({ turn, pending, onRetry, children }: TurnViewProps) {
  const questionId = useId()
  return (
    <article tabIndex={-1} className="turn" id={`turn-${turn.id}`} aria-labelledby={questionId}>
      <div className="question">
        <h2 id={questionId}>{keepTogether(turn.question)}</h2>
      </div>
      <div className="response" aria-busy={turn.status === "loading"}>
        <Speaker />
        {turn.status === "loading" && <Searching />}
        {turn.status === "answered" && (
          <div className="result-content">
            <AnswerView question={turn.question} answer={turn.answer} />
          </div>
        )}
        {turn.status === "failed" && (
          <div className="result-content">
            <ResultSection title="Couldn't answer" hideTitle>
              <p className="lead">{FAILURE_MESSAGES[turn.failure]}</p>
              <Button disabled={pending} className="button primary retry" onClick={() => onRetry(turn)}>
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

/** A search that takes this long is usually on its second try at an answer. */
const SLOW_MS = 8000

/** The citations an answer will carry, filling with light while its pages are searched. */
function Searching() {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SLOW_MS)
    return () => clearTimeout(timer)
  }, [])
  return (
    <p className="searching" aria-hidden="true">
      <Window />
      <Window />
      <Window />
      <span key={String(slow)}>{slow ? "Still checking pages" : "Checking pages"}</span>
    </p>
  )
}
