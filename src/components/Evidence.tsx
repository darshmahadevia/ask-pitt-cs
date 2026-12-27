import { useState } from "react"
import type { Source } from "../api"
import { supportingSpans } from "../evidence"
import { originalLabel, passageText, placeInDocument, provenance } from "../format"
import { ExternalLink } from "./ExternalLink"
import { NewTabIcon } from "./Icons"

/** Pitt's words behind one claim: the sentence that supports it, or the whole passage when none clearly does. */
export function Evidence({ claim, source }: { claim: string; source: Source }) {
  const [whole, setWhole] = useState(false)
  const { heading, location } = placeInDocument(source)
  const { text } = source
  const spans = supportingSpans(claim, source)
  const marks = spans.map(({ start, end }) => <mark key={start}>{passageText(text.slice(start, end), text)}</mark>)
  const between = (from: number, to: number) => text.slice(from, to)
  const [first, second] = spans
  const last = second ?? first
  const shortened = first && last && (between(0, first.start) + between(last.end, text.length)).trim() !== ""

  return (
    <div className="evidence">
      <p className="evidence-source">
        <b>{heading}</b>
        {location && `, ${location}`}
      </p>
      {!first && /[.\n]\s*\S/.test(text) && (
        <p className="evidence-source">No single sentence clearly matches this, so here is the whole passage.</p>
      )}
      <blockquote className="passage">
        {!first || !last ? (
          passageText(text)
        ) : (
          <>
            {whole && passageText(between(0, first.start), text)}
            {marks[0]}
            {second && (whole || !between(first.end, second.start).trim() ? between(first.end, second.start) : "\n…\n")}
            {marks[1]}
            {whole && passageText(between(last.end, text.length), text)}
          </>
        )}
      </blockquote>
      <div className="origin">
        {shortened && (
          <button type="button" className="whole" aria-expanded={whole} onClick={() => setWhole(!whole)}>
            {whole ? "Show less" : "Show full passage"}
          </button>
        )}
        <p className="original">
          <ExternalLink href={source.url}>
            {originalLabel(source.url)}
            <NewTabIcon />
          </ExternalLink>
        </p>
        <p className="provenance">{provenance(source)}</p>
      </div>
    </div>
  )
}
