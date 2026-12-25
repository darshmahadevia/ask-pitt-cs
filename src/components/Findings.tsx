import type { Claim } from "../api"
import { keepTogether, widenSpaces } from "../format"
import { findQuotedRule, mentionedEvents, splitClaims } from "../structure"
import { Citations, type CitationsProps } from "./Citations"
import { CourseRequirement } from "./CourseRequirement"
import { KeyDates } from "./KeyDates"

type FindingsProps = Omit<CitationsProps, "claim"> & {
  claims: Claim[]
}

/** The direct answer first, then what it depends on, one point to a line. */
export function Findings({ claims, ...evidence }: FindingsProps) {
  const [first, ...others] = claims
  if (!first) return null

  const quoted = findQuotedRule(first)
  if (quoted) {
    return (
      <div className="findings">
        <CourseRequirement {...quoted}>
          <Citations claim={first} {...evidence} />
        </CourseRequirement>
        <Points claims={splitClaims([{ ...first, text: quoted.rest }, ...others])} {...evidence} />
      </div>
    )
  }

  const [lead, ...points] = splitClaims(claims)
  return (
    <div className="findings">
      {lead && (
        <p className="lead">
          <Statement claim={lead} {...evidence} />
        </p>
      )}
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
