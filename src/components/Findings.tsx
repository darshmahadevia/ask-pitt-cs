import type { Claim, Source } from "../api"
import { citedCourseRules, mentionedEvents, splitClaims } from "../structure"
import { Cited } from "./Cited"
import { CourseRequirement } from "./CourseRequirement"
import { KeyDates } from "./KeyDates"

export type FindingsProps = {
  claims: Claim[]
  sources: Source[]
}

/** The direct answer first, then what it depends on, one point to a line. */
export function Findings({ claims, sources }: FindingsProps) {
  const [lead, ...points] = splitClaims(claims)
  if (!lead) return null
  return (
    <div className="findings">
      <Cited className="lead" claim={lead} sources={sources} />
      {citedCourseRules(claims, sources).map((published) => (
        <CourseRequirement key={published.sourceId} {...published} sources={sources} />
      ))}
      <KeyDates events={mentionedEvents(claims, sources)} />
      {points.length > 0 && (
        <ul className="points">
          {points.map((claim, index) => (
            <li key={index}>
              <Cited claim={claim} sources={sources} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
