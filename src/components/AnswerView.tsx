import { memo } from "react"
import type { Answer } from "../api"
import { ADVISING_URL, MODE_TITLES, MODE_WINDOWS, sourcesOnlyNote } from "../content"
import { calendarEvents, datedSource, plainText, usefulLinks } from "../structure"
import { CopyButton } from "./CopyButton"
import { ExternalLink } from "./ExternalLink"
import { Findings } from "./Findings"
import { KeyDates } from "./KeyDates"
import { Positions } from "./Positions"
import { ResultSection } from "./ResultSection"
import { SourceList } from "./SourceList"
import { Sources } from "./Sources"
import { UsefulLinks } from "./UsefulLinks"

type AnswerViewProps = {
  question: string
  answer: Answer
}

/** Every answer keeps one order: what Pitt says, what to watch for, where to go next, then the evidence. */
export const AnswerView = memo(function AnswerView({ question, answer }: AnswerViewProps) {
  const { mode, claims, sources, reason } = answer

  if (mode === "no_match") {
    const pages = sources.map(({ section, title, url }) => ({ label: `${section}, ${title}`, url }))
    const links = [...pages, ...usefulLinks(sources), { label: "SCI advising", url: ADVISING_URL }]
      .filter(({ url }, index, all) => all.findIndex((link) => link.url === url) === index)
    return (
      <ResultSection title={MODE_TITLES[mode]} hideTitle>
        <p className="lead">The Pitt pages collected here don't answer this.</p>
        <p className="note">Try naming a course, term or policy.</p>
        <UsefulLinks links={links} />
      </ResultSection>
    )
  }

  if (mode === "sources") {
    const dated = datedSource(question, sources)
    const events = dated ? calendarEvents(dated) : []
    return (
      <ResultSection title={MODE_TITLES[mode]} windows={MODE_WINDOWS[mode]}>
        <p className="note">{sourcesOnlyNote(reason)}</p>
        {events.length === 1 && reason !== "insufficient" && <KeyDates events={events} sources={sources} />}
        <SourceList sources={sources} openId={(dated ?? sources[0])?.id} />
      </ResultSection>
    )
  }

  const links = usefulLinks(sources)
  const Body = mode === "conflict" ? Positions : Findings
  return (
    <ResultSection title={MODE_TITLES[mode]} windows={MODE_WINDOWS[mode]} hideTitle={mode === "answer"}>
      <Body claims={claims} sources={sources} />
      {mode === "partial" && (
        <p className="note caveat">
          Confirm the rest with{" "}
          <ExternalLink href={ADVISING_URL}>SCI advising</ExternalLink>.
        </p>
      )}
      {mode === "conflict" && (
        <p className="note caveat">
          Confirm with <ExternalLink href={ADVISING_URL}>SCI advising</ExternalLink> before you rely on either.
        </p>
      )}
      <UsefulLinks links={links} />
      <Sources sources={sources} shown={links}>
        <CopyButton text={plainText(question, answer)} />
      </Sources>
    </ResultSection>
  )
})
