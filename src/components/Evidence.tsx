import { useState } from "react"
import type { Source } from "../api"
import { supportingSpans } from "../evidence"
import { passageText } from "../format"
import { Origin } from "./Origin"

type EvidenceProps = {
  claim: string
  source: Source
  /** Whether the document is already named above the claim. */
  named?: boolean
}

/** Past this many characters, a passage with nothing marked in it starts folded. */
const LONG_PASSAGE = 280

/** Pitt's words behind one claim: the sentence that supports it, or the whole passage when none clearly does. */
export function Evidence({ claim, source, named }: EvidenceProps) {
  const [whole, setWhole] = useState(false)
  const { text } = source
  const spans = supportingSpans(claim, source)
  const marks = spans.map(({ start, end }) => <mark key={start}>{passageText(text.slice(start, end), text)}</mark>)
  const between = (from: number, to: number) => text.slice(from, to)
  const [first, second] = spans
  const last = second ?? first
  const shortened =
    first && last ? (between(0, first.start) + between(last.end, text.length)).trim() !== "" : text.length > LONG_PASSAGE

  return (
    <div className="evidence">
      {!first && /[.\n]\s*\S/.test(text) && <p className="unmatched">No single sentence clearly matches this.</p>}
      <blockquote className="passage" data-clamped={(!first && shortened && !whole) || undefined}>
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
      <Origin source={source} named={named}>
        {shortened && (
          <button type="button" className="whole" aria-expanded={whole} onClick={() => setWhole(!whole)}>
            {whole ? "Less" : "More"}
            <span className="visually-hidden"> of this passage</span>
          </button>
        )}
      </Origin>
    </div>
  )
}
