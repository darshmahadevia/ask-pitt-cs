import type { Source } from "../api"
import { keepTogether } from "../format"
import { parseCourseRule, type Requirement } from "../structure"
import { Cited } from "./Cited"

type CourseRequirementProps = {
  course: string
  /** The rule as Pitt publishes it. */
  rule: string
  sourceId: string
  sources: Source[]
}

/** The model may treat a course the student didn't mention as one they haven't taken. */
const OwnRecord = () => (
  <p className="note">A course you didn't mention may already count.</p>
)

/** A published prerequisite as a checklist, or in Pitt's own words when it can't be read for certain. */
export function CourseRequirement({ course, rule, sourceId, sources }: CourseRequirementProps) {
  const claim = { text: rule, source_ids: [sourceId] }
  const parsed = parseCourseRule(rule)
  if (!parsed) {
    return (
      <>
        <Cited className="rule-intro" claim={claim} sources={sources}>
          SCI lists this rule for {keepTogether(course)}.
        </Cited>
        <blockquote className="quoted-rule">{keepTogether(rule)}</blockquote>
        <OwnRecord />
      </>
    )
  }

  const { requirement, grade } = parsed
  const single = typeof requirement === "string"
  const either = !single && requirement.join === "or"
  const rows = single ? [requirement] : requirement.of
  return (
    <>
      <Cited className="rule-intro" claim={claim} sources={sources}>
        SCI lists {single ? "this" : either ? "any one of these" : "all of these"} as required for{" "}
        {keepTogether(course)}.
      </Cited>
      <div className="rule">
        <ul className="requirements" data-join={single ? undefined : requirement.join}>
          {rows.map((row, index) => (
            <li key={index}>
              <Courses requirement={row} />
            </li>
          ))}
        </ul>
        {grade && <p className="requirement-grade">{grade}.</p>}
      </div>
      <OwnRecord />
    </>
  )
}

function Courses({ requirement, nested }: { requirement: Requirement; nested?: boolean }) {
  if (typeof requirement === "string") return <b>{keepTogether(requirement)}</b>
  const { join, of } = requirement
  return (
    <>
      {nested && "("}
      {of.map((part, index) => (
        <span key={index}>
          {index > 0 && ` ${join} `}
          <Courses requirement={part} nested />
        </span>
      ))}
      {nested && ")"}
    </>
  )
}
