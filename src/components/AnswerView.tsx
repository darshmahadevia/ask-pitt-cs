import { useState } from "react"
import type { Answer } from "../api"
import { ADVISING_URL, MODE_TITLES, sourcesOnlyNote } from "../content"
import { followIntoView } from "../motion"
import { Claims } from "./Claims"
import { ExternalLink } from "./ExternalLink"
import { ResultSection } from "./ResultSection"
import { SourceList } from "./SourceList"
import { SuggestedPages } from "./SuggestedPages"

type AnswerViewProps = {
  answer: Answer
}

export function AnswerView({ answer }: AnswerViewProps) {
  const { mode, claims, sources, reason } = answer
  const [openIds, setOpenIds] = useState(() => initiallyOpen(answer))
  const [citedId, setCitedId] = useState<string | null>(null)

  function openCitation(id: string) {
    setOpenIds((ids) => (ids.includes(id) ? ids : [...ids, id]))
    setCitedId(id)
    const source = document.getElementById(`source-${sources.findIndex((candidate) => candidate.id === id) + 1}`)
    if (!source) return
    source.querySelector("button")?.focus({ preventScroll: true })
    followIntoView(source)
  }

  if (mode === "no_match") {
    return (
      <ResultSection title={MODE_TITLES[mode]}>
        <p className="lead">The Pitt pages collected here don't answer this.</p>
        <p className="note">Try naming a course, term or policy.</p>
        {sources.length > 0 && <SuggestedPages sources={sources} />}
      </ResultSection>
    )
  }

  const sourceList = (
    <SourceList
      sources={sources}
      openIds={openIds}
      onOpenIdsChange={setOpenIds}
      citedId={citedId}
      showPreviews={mode === "sources"}
    />
  )

  if (mode === "sources") {
    return (
      <ResultSection title={MODE_TITLES[mode]}>
        <p className="note">{sourcesOnlyNote(reason)}</p>
        {sourceList}
      </ResultSection>
    )
  }

  return (
    <>
      <ResultSection title={MODE_TITLES[mode]}>
        <Claims
          claims={claims}
          sources={sources}
          citedId={citedId}
          attributed={mode === "conflict"}
          onCite={openCitation}
        />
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
      </ResultSection>
      <ResultSection title="Sources">{sourceList}</ResultSection>
    </>
  )
}

/** Passages open by themselves only when reading them is the answer. */
function initiallyOpen({ mode, claims, sources }: Answer): string[] {
  if (mode === "sources") return sources.slice(0, 1).map((source) => source.id)
  if (mode === "conflict") return [...new Set(claims.flatMap((claim) => claim.source_ids))]
  return []
}
