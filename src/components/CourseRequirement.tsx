import type { ReactNode } from "react"
import { keepTogether } from "../format"
import { parseCourseRule, type Requirement } from "../structure"

type CourseRequirementProps = {
  course: string
  /** The rule as Pitt publishes it. */
  rule: string
  /** The citation for it. */
  children: ReactNode
}

/** A published prerequisite as a checklist, or in Pitt's own words when it can't be read for certain. */
export function CourseRequirement({ course, rule, children }: CourseRequirementProps) {
  const parsed = parseCourseRule(rule)
  if (!parsed) {
    return (
      <>
        <p className="lead">
          SCI lists this rule for {keepTogether(course)}.{children}
        </p>
        <blockquote className="facts quoted-rule">{keepTogether(rule)}</blockquote>
      </>
    )
  }

  const { requirement, grade } = parsed
  const single = typeof requirement === "string"
  const either = !single && requirement.join === "or"
  const rows = single ? [requirement] : requirement.of
  return (
    <>
      <p className="lead">
        SCI lists {single ? "this" : either ? "any one of these" : "all of these"} as required for{" "}
        {keepTogether(course)}.{children}
      </p>
      <div className="facts">
        <ul className="requirements">
          {rows.map((row, index) => (
            <li key={index}>
              <Courses requirement={row} />
            </li>
          ))}
        </ul>
        {grade && <p className="requirement-grade">{grade}.</p>}
      </div>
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
