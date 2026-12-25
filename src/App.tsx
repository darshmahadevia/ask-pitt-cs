import { useRef, useState } from "react"
import { questionLength } from "./api"
import { Cathedral } from "./components/Cathedral"
import { Coverage } from "./components/Coverage"
import { Examples } from "./components/Examples"
import { NewChatIcon } from "./components/Icons"
import { QuestionForm } from "./components/QuestionForm"
import { Skyline } from "./components/Skyline"
import { Thread } from "./components/Thread"
import { FAILURE_MESSAGES, MODE_TITLES } from "./content"
import { morph } from "./motion"
import { type Turn, useThread } from "./useThread"

/** The Cathedral is fully lit by a question of about this many characters. */
const FULL_GLOW_LENGTH = 90

export function App() {
  const [draft, setDraft] = useState("")
  const [introduced, setIntroduced] = useState(false)
  const { turns, nextId, answer, reset } = useThread()
  const questionRef = useRef<HTMLTextAreaElement>(null)
  const chatting = turns.length > 0
  const pending = turns.some((turn) => turn.status === "loading")

  /** The question's words leave the box, or the example, and become its bubble in the thread. */
  function ask(question: string, origin: HTMLElement | null) {
    if (pending) return
    if (origin) origin.style.viewTransitionName = `bubble-${nextId}`
    focusUnlessTouch()
    void answer({ id: nextId, question }, (commit) =>
      morph(
        () => {
          if (origin) origin.style.viewTransitionName = ""
          setDraft("")
          setIntroduced(true)
          commit()
        },
        () => document.getElementById(`turn-${nextId}`)?.scrollIntoView({ block: "start", behavior: "instant" }),
      ),
    )
  }

  function retry(turn: Turn) {
    void answer(turn, async (commit) => commit())
  }

  function startOver() {
    reset((commit) =>
      morph(
        () => {
          setDraft("")
          commit()
        },
        () => window.scrollTo({ top: 0, behavior: "instant" }),
      ),
    )
    focusUnlessTouch()
  }

  /** On phones this would raise the keyboard over the page. */
  function focusUnlessTouch() {
    if (matchMedia("(pointer: fine)").matches) questionRef.current?.focus({ preventScroll: true })
  }

  return (
    <div className="app" data-chatting={chatting || undefined} data-intro={!introduced || undefined}>
      <header className="masthead">
        {chatting && <div className="bar" />}
        <div className="page">
          {chatting && <Cathedral glow={0} />}
          <h1>
            {chatting ? (
              <button type="button" className="home" aria-label="Ask Pitt CS, start over" onClick={startOver}>
                Ask Pitt CS
              </button>
            ) : (
              "Ask Pitt CS"
            )}
          </h1>
          <p className="tagline">Unofficial student project</p>
          {chatting && (
            <button type="button" className="new-chat" onClick={startOver}>
              <NewChatIcon />
              <span>New chat</span>
            </button>
          )}
        </div>
      </header>
      <main>
        <div className="stage">
          {!chatting && <Skyline glow={Math.min(1, questionLength(draft) / FULL_GLOW_LENGTH)} />}
          {chatting ? (
            <Thread turns={turns} onRetry={retry} onAsk={ask} />
          ) : (
            <div className="opening">
              <p className="pitch">
                Pitt CS answers <span>you can check.</span>
              </p>
              <p className="lede">
                Ask about deadlines, prerequisites, forms and degree rules. Every answer links to the Pitt page
                behind it.
              </p>
            </div>
          )}
          <QuestionForm
            ref={questionRef}
            draft={draft}
            onDraftChange={setDraft}
            onSubmit={(question) => ask(question, questionRef.current)}
            pending={pending}
            chatting={chatting}
          />
          {!chatting && <Examples onAsk={ask} />}
        </div>
        {!chatting && <Coverage />}
      </main>
      {!chatting && (
        <footer>
          <p>
            Not affiliated with the University of Pittsburgh. For approvals and exceptions, ask your advisor.
          </p>
        </footer>
      )}
      <p role="status" className="visually-hidden">
        {announcement(turns.at(-1))}
      </p>
    </div>
  )
}

function announcement(turn: Turn | undefined): string {
  switch (turn?.status) {
    case undefined:
      return ""
    case "loading":
      return "Checking Pitt pages"
    case "failed":
      return FAILURE_MESSAGES[turn.failure]
    case "answered": {
      const count = turn.answer.sources.length
      const sources = count === 1 ? "1 source" : `${count} sources`
      return `${MODE_TITLES[turn.answer.mode]}, ${count === 0 ? "no sources" : sources}`
    }
  }
}
