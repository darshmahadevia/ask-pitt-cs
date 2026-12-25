import { Button } from "@ui-sdk/react/button"
import { Field, FieldError, FieldLabel } from "@ui-sdk/react/field"
import { Textarea } from "@ui-sdk/react/textarea"
import { type Ref, type SubmitEvent, useState } from "react"
import { MAX_QUESTION_LENGTH, questionLength } from "../api"
import { GROQ_DATA_URL } from "../content"
import { ExternalLink } from "./ExternalLink"

const SHOW_COUNT_FROM = 400

type QuestionFormProps = {
  ref: Ref<HTMLTextAreaElement>
  draft: string
  onDraftChange: (draft: string) => void
  onSubmit: (question: string) => void
  pending: boolean
}

export function QuestionForm({ ref, draft, onDraftChange, onSubmit, pending }: QuestionFormProps) {
  const [submitted, setSubmitted] = useState(false)
  const question = draft.trim()
  const length = questionLength(question)
  const problem = submitted ? describeProblem(length) : null

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    if (describeProblem(length)) {
      setSubmitted(true)
      event.currentTarget.querySelector("textarea")?.focus()
      return
    }
    setSubmitted(false)
    dismissTouchKeyboard()
    onSubmit(question)
  }

  return (
    <form className="ask" onSubmit={handleSubmit} noValidate>
      <Field name="question" invalid={problem ? true : undefined}>
        <FieldLabel className="ask-label">Your question</FieldLabel>
        <div className="ask-box">
          <Textarea
            ref={ref}
            value={draft}
            onValueChange={onDraftChange}
            placeholder="When is the last day to withdraw?"
            rows={2}
            autoResize
            submitShortcut="enter"
            enterKeyHint="go"
          />
          <div className="ask-footer">
            <p className="privacy">
              Ask Pitt CS doesn't save your questions. To generate an answer, we send your question and relevant
              public Pitt excerpts to <ExternalLink href={GROQ_DATA_URL}>Groq</ExternalLink>. Leave out names,
              student IDs and private records.
            </p>
            <Button type="submit" className="ask-button" disabled={pending} focusableWhenDisabled>
              Ask
            </Button>
          </div>
        </div>
        {length >= SHOW_COUNT_FROM && (
          <p className="ask-count">
            {length} of {MAX_QUESTION_LENGTH} characters
          </p>
        )}
        {problem && (
          <FieldError match className="ask-problem">
            {problem}
          </FieldError>
        )}
      </Field>
    </form>
  )
}

function describeProblem(length: number): string | null {
  if (length === 0) return "Type a question first."
  const excess = length - MAX_QUESTION_LENGTH
  if (excess > 0) return `Shorten your question by ${excess} ${excess === 1 ? "character" : "characters"}.`
  return null
}

/** On phones the keyboard would cover the answer that is about to appear. */
function dismissTouchKeyboard() {
  if (matchMedia("(pointer: coarse)").matches && document.activeElement instanceof HTMLTextAreaElement) {
    document.activeElement.blur()
  }
}
