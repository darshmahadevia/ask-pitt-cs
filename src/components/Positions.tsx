import { Cited } from "./Cited"
import type { FindingsProps } from "./Findings"

/** Sets conflicting rules side by side under the page each comes from, so they never read as one voice. */
export function Positions({ claims, sources }: FindingsProps) {
  return (
    <div className="findings positions">
      {claims.map((claim, index) => {
        const pages = sources.filter(({ id }) => claim.source_ids.includes(id))
        return (
          <div className="position" key={index}>
            <p className="claim-source">{pages.map(({ title }) => title).join(" and ")}</p>
            <Cited claim={claim} sources={sources} />
          </div>
        )
      })}
    </div>
  )
}
