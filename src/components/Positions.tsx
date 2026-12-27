import { Cited } from "./Cited"
import type { FindingsProps } from "./Findings"

/** Sets conflicting rules side by side, each over Pitt's own words for it, so they never read as one voice. */
export function Positions({ claims, sources }: FindingsProps) {
  return (
    <div className="positions">
      {claims.map((claim, index) => {
        const pages = sources.filter(({ id }) => claim.source_ids.includes(id))
        return (
          <div className="position" key={index}>
            <p className="claim-source">{pages.map(({ title }) => title).join(" and ")}</p>
            <Cited className="stance" claim={claim} sources={sources} opened />
          </div>
        )
      })}
    </div>
  )
}
