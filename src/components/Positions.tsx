import { type FindingsProps, Statement } from "./Findings"

/** Sets conflicting rules side by side under the page each comes from, so they never read as one voice. */
export function Positions({ claims, ...evidence }: FindingsProps) {
  return (
    <div className="findings positions">
      {claims.map((claim, index) => {
        const pages = evidence.sources.filter(({ id }) => claim.source_ids.includes(id))
        return (
          <div className="position" key={index}>
            <p className="claim-source">{pages.map(({ title }) => title).join(" and ")}</p>
            <p>
              <Statement claim={claim} {...evidence} />
            </p>
          </div>
        )
      })}
    </div>
  )
}
