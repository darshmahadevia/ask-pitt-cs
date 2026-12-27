import { useRef, useState } from "react"
import { Examples } from "./components/Examples"
import { ExternalLink } from "./components/ExternalLink"
import { Help } from "./components/Help"
import { NewChatIcon } from "./components/Icons"
import { PittName } from "./components/PittName"
import { PixelHorizon } from "./components/PixelHorizon"
import { QuestionForm } from "./components/QuestionForm"
import { Thread } from "./components/Thread"
import { FAILURE_MESSAGES, GROQ_DATA_URL, MODE_TITLES } from "./content"
import { glide, scrollToTurn } from "./motion"
import { type Turn, useThread } from "./useThread"

export function App() {
  const [draft, setDraft] = useState("")
  const [introduced, setIntroduced] = useState(false)
  const { turns, active, nextId, answer, reset } = useThread()
  const questionRef = useRef<HTMLTextAreaElement>(null)
  const mainRef = useRef<HTMLElement>(null)
  const chatting = turns.length > 0
  const pending = active?.status === "loading"

  /** The first question turns the page into a thread. Later ones join it, and the page scrolls to them. */
  function ask(question: string) {
    if (pending) return
    focusUnlessTouch()
    void answer({ id: nextId, question }, (commit) => {
      const update = () => {
        setDraft("")
        setIntroduced(true)
        commit()
      }
      return chatting ? scrollToTurn(nextId, update) : glide(update)
    })
  }

  function retry(turn: Turn) {
    if (pending) return
    document.getElementById(`turn-${turn.id}`)?.focus({ preventScroll: true })
    void answer(turn, async (commit) => commit())
  }

  function startOver() {
    reset((commit) =>
      glide(() => {
        setDraft("")
        commit()
      }),
    )
    // The button that was pressed is about to go, and focus with it.
    if (!focusUnlessTouch()) mainRef.current?.focus({ preventScroll: true })
  }

  /** On phones this would raise the keyboard over the page. */
  function focusUnlessTouch() {
    const precise = matchMedia("(pointer: fine)").matches
    if (precise) questionRef.current?.focus({ preventScroll: true })
    return precise
  }

  return (
    <div className="app" data-chatting={chatting || undefined} data-intro={!introduced || undefined}>
      <header className="masthead">
        <div className="page">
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
          {chatting ? (
            <button type="button" className="new-chat" onClick={startOver}>
              <NewChatIcon />
              <span>New chat</span>
            </button>
          ) : (
            <Help />
          )}
        </div>
      </header>
      <main ref={mainRef} tabIndex={-1}>
        <div className="stage">
          {!chatting && <PixelHorizon />}
          {chatting ? (
            <Thread turns={turns} pending={pending} onRetry={retry} onAsk={ask} />
          ) : (
            <div className="opening">
              <p className="pitch">
                <PittName opening={!introduced} /> <span className="rest">CS answers</span>{" "}
                <span className="rest line">you can check.</span>
              </p>
            </div>
          )}
          <QuestionForm
            ref={questionRef}
            draft={draft}
            onDraftChange={setDraft}
            onSubmit={ask}
            pending={pending}
            chatting={chatting}
          />
          {!chatting && (
            <>
              <Examples onAsk={ask} />
              <p className="privacy">
                Questions go to <ExternalLink href={GROQ_DATA_URL}>Groq</ExternalLink> and aren't saved here. Leave
                out personal details.
              </p>
            </>
          )}
        </div>
      </main>
      {!chatting && (
        <footer>
          <p>
            Not affiliated with the University of Pittsburgh. For approvals and exceptions, ask your advisor.
          </p>
        </footer>
      )}
      <p role="status" className="visually-hidden">
        {announcement(active)}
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
