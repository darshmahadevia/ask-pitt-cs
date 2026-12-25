import type { Claim, Source } from "../api"
import { keepCourseCodes, placeInDocument } from "../format"

type ClaimsProps = {
  claims: Claim[]
  sources: Source[]
  citedId: string | null
  /** Names each claim's source, so conflicting rules are never read as one voice. */
  attributed: boolean
  onCite: (sourceId: string) => void
}

export function Claims({ claims, sources, citedId, attributed, onCite }: ClaimsProps) {
  return (
    <div className="claims">
      {claims.map((claim, index) => {
        const cited = sources.filter((source) => claim.source_ids.includes(source.id))
        return (
          <div className="claim" key={index}>
            {attributed && cited.length > 0 && (
              <p className="claim-source">{cited.map((source) => source.title).join(" and ")}</p>
            )}
            <p className="claim-text">
              {keepCourseCodes(claim.text)}
              {cited.map((source) => (
                <Citation
                  key={source.id}
                  number={sources.indexOf(source) + 1}
                  heading={placeInDocument(source).heading}
                  current={source.id === citedId}
                  onPress={() => onCite(source.id)}
                />
              ))}
            </p>
          </div>
        )
      })}
    </div>
  )
}

type CitationProps = {
  number: number
  heading: string
  current: boolean
  onPress: () => void
}

function Citation({ number, heading, current, onPress }: CitationProps) {
  return (
    <span className="citation">
      {"\u00a0"}
      <button
        type="button"
        className="marker"
        aria-label={`Source ${number}, ${heading}`}
        data-current={current || undefined}
        onClick={onPress}
      >
        {number}
      </button>
    </span>
  )
}
