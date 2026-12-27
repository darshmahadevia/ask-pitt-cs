import { Button } from "@ui-sdk/react/button"
import { Field, FieldError, FieldLabel } from "@ui-sdk/react/field"
import { Textarea } from "@ui-sdk/react/textarea"
import { type MouseEvent, type Ref, type RefObject, type SubmitEvent, useEffect, useLayoutEffect, useRef, useState } from "react"
import { MAX_QUESTION_LENGTH, questionLength } from "../api"
import { HINTS } from "../content"
import { ArrowIcon } from "./Icons"
import { Window } from "./Window"

const SHOW_COUNT_FROM = 400

type QuestionFormProps = {
  ref: Ref<HTMLTextAreaElement>
  draft: string
  onDraftChange: (draft: string) => void
  onSubmit: (question: string) => void
  pending: boolean
  /** Whether a thread is open above the box. */
  chatting: boolean
}

export function QuestionForm({ ref, draft, onDraftChange, onSubmit, pending, chatting }: QuestionFormProps) {
  const [submitted, setSubmitted] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  useReportedHeight(formRef, chatting)
  // Asking an example or starting over also empties the box, and that isn't a mistake to point out.
  useEffect(() => setSubmitted(false), [pending, chatting])
  const question = draft.trim()
  const length = questionLength(question)
  // A question that runs long is pointed out while writing. A missing one, only after asking.
  const problem = submitted || length > MAX_QUESTION_LENGTH ? describeProblem(length) : null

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

  function handleChange(value: string) {
    setSubmitted(false)
    onDraftChange(value)
  }

  return (
    <form ref={formRef} className="ask" onSubmit={handleSubmit} noValidate>
      <Field name="question" invalid={problem ? true : undefined}>
        <FieldLabel className="visually-hidden">Your question</FieldLabel>
        <div className="ask-tray">
          <div className="ask-box" onClick={focusFromEdge}>
            <div className="ask-field">
              <Textarea
                ref={ref}
                value={draft}
                onValueChange={handleChange}
                placeholder={chatting ? "Ask another question" : undefined}
                rows={1}
                autoResize
                submitShortcut="enter"
                enterKeyHint="send"
              />
              {!chatting && draft === "" && <Hints />}
            </div>
            <Button
              type="submit"
              className="button primary ask-button"
              aria-label="Ask"
              data-busy={pending || undefined}
              data-ready={(length > 0 && length <= MAX_QUESTION_LENGTH) || undefined}
              disabled={pending}
              focusableWhenDisabled
            >
              <ArrowIcon />
              {pending && <Window />}
            </Button>
          </div>
          <div className="ask-status">
            {problem && (
              <FieldError match className="ask-problem">
                {problem}
              </FieldError>
            )}
            {length >= SHOW_COUNT_FROM && !problem && (
              <p className="ask-count">
                {length} of {MAX_QUESTION_LENGTH} characters
              </p>
            )}
          </div>
        </div>
      </Field>
      {chatting && <p className="fallible">AI can give wrong answers</p>}
    </form>
  )
}

/** The card looks like one big field, so a press anywhere on it starts the question. */
function focusFromEdge({ target, currentTarget }: MouseEvent<HTMLElement>) {
  if (target === currentTarget) currentTarget.querySelector("textarea")?.focus()
}

/** Tells the page how much of the thread the box covers, for scrolling and for room under an answer. */
function useReportedHeight(ref: RefObject<HTMLElement | null>, chatting: boolean) {
  useLayoutEffect(() => {
    const form = ref.current
    if (!form || !chatting) return
    const style = document.documentElement.style
    function report(height: number) {
      const value = `${height}px`
      if (style.getPropertyValue("--composer") !== value) style.setProperty("--composer", value)
    }
    report(form.offsetHeight)
    const observer = new ResizeObserver(([entry]) => report(entry?.borderBoxSize[0]?.blockSize ?? form.offsetHeight))
    observer.observe(form, { box: "border-box" })
    return () => observer.disconnect()
  }, [ref, chatting])
}

/** Moves to the next hint each time one has faded out. Without motion, the first one stays. */
function Hints() {
  const [index, setIndex] = useState(0)
  return (
    <p className="hint" key={index} aria-hidden="true" onAnimationEnd={() => setIndex(index + 1)}>
      Try: {HINTS[index % HINTS.length]}
    </p>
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
