import type { Claim } from "../api"
import { keepTogether, widenSpaces } from "../format"
import { citedCourseRules, mentionedEvents, splitClaims } from "../structure"
import { Citations, type CitationsProps } from "./Citations"
import { CourseRequirement } from "./CourseRequirement"
import { KeyDates } from "./KeyDates"

type FindingsProps = Omit<CitationsProps, "claim"> & {
  claims: Claim[]
}

/** The direct answer first, then what it depends on, one point to a line. */
export function Findings({ claims, ...evidence }: FindingsProps) {
  const [lead, ...points] = splitClaims(claims)
  if (!lead) return null
  return (
    <div className="findings">
      <p className="lead">
        <Statement claim={lead} {...evidence} />
      </p>
      {citedCourseRules(claims, evidence.sources).map(({ course, rule, sourceId }) => (
        <CourseRequirement key={sourceId} course={course} rule={rule}>
          <Citations claim={{ text: rule, source_ids: [sourceId] }} {...evidence} />
        </CourseRequirement>
      ))}
      <KeyDates events={mentionedEvents(claims, evidence.sources)} />
      <Points claims={points} {...evidence} />
    </div>
  )
}

function Points({ claims, ...evidence }: FindingsProps) {
  if (claims.length === 0) return null
  return (
    <ul className="points">
      {claims.map((claim, index) => (
        <li key={index}>
          <Statement claim={claim} {...evidence} />
        </li>
      ))}
    </ul>
  )
}

export function Statement({ claim, ...evidence }: CitationsProps) {
  return (
    <>
      {keepTogether(widenSpaces(claim.text))}
      <Citations claim={claim} {...evidence} />
    </>
  )
}
