import type { Claim, Source } from "../api"
import { placeInDocument } from "../format"

export type CitationsProps = {
  claim: Claim
  sources: Source[]
  citedId: string | null
  onCite: (sourceId: string) => void
}

/** The lit windows after a sentence. Each one opens the passage behind it. */
export function Citations({ claim, sources, citedId, onCite }: CitationsProps) {
  return sources.map(
    (source, index) =>
      claim.source_ids.includes(source.id) && (
        <span className="citation" key={source.id}>
          {"\u00a0"}
          <button
            type="button"
            className="marker"
            aria-label={`Source ${index + 1}, ${placeInDocument(source).heading}`}
            data-current={source.id === citedId || undefined}
            onClick={() => onCite(source.id)}
          >
            {index + 1}
          </button>
        </span>
      ),
  )
}
