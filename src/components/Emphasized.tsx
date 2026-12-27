import { keepTogether } from "../format"
import { keyPhrases } from "../structure"

/** A supporting point in its own words, with the part to catch while scanning in bold. */
export function Emphasized({ text }: { text: string }) {
  let end = 0
  const parts = keyPhrases(text).map((phrase) => {
    const before = text.slice(end, phrase.start)
    end = phrase.end
    return (
      <span key={phrase.start}>
        {keepTogether(before)}
        <b>{keepTogether(text.slice(phrase.start, phrase.end))}</b>
      </span>
    )
  })
  return (
    <>
      {parts}
      {keepTogether(text.slice(end))}
    </>
  )
}
