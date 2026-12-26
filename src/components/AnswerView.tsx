import { memo, useState } from "react"
import type { Answer, Source } from "../api"
import { ADVISING_URL, MODE_TITLES, sourcesOnlyNote } from "../content"
import { followIntoView } from "../motion"
import { calendarEvents, plainText, usefulLinks } from "../structure"
import { CopyButton } from "./CopyButton"
import { ExternalLink } from "./ExternalLink"
import { Findings } from "./Findings"
import { KeyDates } from "./KeyDates"
import { Positions } from "./Positions"
import { ResultSection } from "./ResultSection"
import { SourceList } from "./SourceList"
import { UsefulLinks } from "./UsefulLinks"

type AnswerViewProps = {
  turnId: number
  question: string
  answer: Answer
}

/** Every answer keeps one order: what Pitt says, what to watch for, where to go next, then the evidence. */
export const AnswerView = memo(function AnswerView({ turnId, question, answer }: AnswerViewProps) {
  const { mode, claims, sources, reason } = answer
  const [openIds, setOpenIds] = useState(() => initiallyOpen(question, answer))
  const [citedId, setCitedId] = useState<string | null>(null)

  const elementId = (number: number) => `source-${turnId}-${number}`

  function openCitation(id: string) {
    setOpenIds((ids) => (ids.includes(id) ? ids : [...ids, id]))
    setCitedId(id)
    const source = document.getElementById(elementId(sources.findIndex((candidate) => candidate.id === id) + 1))
    if (!source) return
    source.querySelector("button")?.focus({ preventScroll: true })
    followIntoView(source)
  }

  if (mode === "no_match") {
    const pages = sources.map(({ section, title, url }) => ({ label: `${section}, ${title}`, url }))
    const links = [...pages, ...usefulLinks(sources), { label: "SCI advising", url: ADVISING_URL }]
      .filter(({ url }, index, all) => all.findIndex((link) => link.url === url) === index)
    return (
      <ResultSection title={MODE_TITLES[mode]}>
        <p className="lead">The Pitt pages collected here don't answer this.</p>
        <p className="note">Try naming a course, term or policy, or ask Pitt directly.</p>
        <UsefulLinks links={links} />
      </ResultSection>
    )
  }

  const sourceList = (
    <SourceList
      sources={sources}
      elementId={elementId}
      openIds={openIds}
      onOpenIdsChange={setOpenIds}
      citedId={citedId}
      showPreviews={mode === "sources"}
    />
  )

  if (mode === "sources") {
    const dated = datedSource(question, sources)
    const events = dated ? calendarEvents(dated) : []
    return (
      <ResultSection title={MODE_TITLES[mode]}>
        <p className="note">{sourcesOnlyNote(reason)}</p>
        {events.length === 1 && reason !== "insufficient" && <KeyDates events={events} />}
        {sourceList}
      </ResultSection>
    )
  }

  const Body = mode === "conflict" ? Positions : Findings
  return (
    <>
      <ResultSection title={MODE_TITLES[mode]} hideTitle={mode === "answer"}>
        <Body claims={claims} sources={sources} citedId={citedId} onCite={openCitation} />
        {mode === "partial" && (
          <p className="note">
            Pitt's pages settle only part of this. Add a detail to your question, or confirm the rest with{" "}
            <ExternalLink href={ADVISING_URL}>SCI advising</ExternalLink>.
          </p>
        )}
        {mode === "conflict" && (
          <p className="note">
            Compare the passages below, then confirm with{" "}
            <ExternalLink href={ADVISING_URL}>SCI advising</ExternalLink> before you rely on either.
          </p>
        )}
        <UsefulLinks links={usefulLinks(sources)} />
      </ResultSection>
      <ResultSection title="Sources" action={<CopyButton text={plainText(question, answer)} />}>
        {sourceList}
      </ResultSection>
    </>
  )
})

/** Passages open by themselves only when reading them is the answer. */
function initiallyOpen(question: string, { mode, claims, sources }: Answer): string[] {
  if (mode === "sources") return [datedSource(question, sources) ?? sources[0]].flatMap((source) => source?.id ?? [])
  if (mode === "conflict") return [...new Set(claims.flatMap((claim) => claim.source_ids))]
  return []
}

/** The calendar entry for the term a question names, when it is one of the two closest matches. */
function datedSource(question: string, sources: Source[]): Source | undefined {
  return sources
    .slice(0, 2)
    .find(({ period }) => period && question.toLowerCase().includes(period.toLowerCase()))
}
