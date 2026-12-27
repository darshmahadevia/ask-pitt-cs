import type { Claim, Source } from "../api"
import { keepTogether } from "../format"
import {
  citedCourseRules,
  eventsBySentence,
  groupPoints,
  mentionedEvents,
  splitClaims,
  splitVerdict,
} from "../structure"
import { Cited } from "./Cited"
import { CourseRequirement } from "./CourseRequirement"
import { Emphasized } from "./Emphasized"
import { DatedSentence } from "./KeyDates"

export type FindingsProps = {
  claims: Claim[]
  sources: Source[]
}

/** Past this many characters, large type takes longer to read than it saves. */
const LONG_LEAD = 130

/** The direct answer first, then requirements, then what it depends on, one point to a line. */
export function Findings({ claims, sources }: FindingsProps) {
  const [opening, ...points] = splitClaims(claims)
  if (!opening) return null
  const [verdict, rest] = splitVerdict(opening.text)
  const lead = { ...opening, text: rest }
  const dated = eventsBySentence([lead, ...points], mentionedEvents(claims, sources))
  const leadEvents = dated.get(lead)
  const verdictWord = verdict && <strong className="verdict">{verdict}</strong>
  return (
    <div className="findings">
      {leadEvents ? (
        <>
          {verdictWord && <p className="lead">{verdictWord}</p>}
          <DatedSentence sentence={lead} sources={sources} events={leadEvents} />
        </>
      ) : (
        <Cited className={rest.length > LONG_LEAD ? "lead long" : "lead"} claim={opening} sources={sources}>
          {verdictWord} {keepTogether(rest)}
        </Cited>
      )}
      {citedCourseRules(claims, sources).map((published) => (
        <CourseRequirement key={published.sourceId} {...published} sources={sources} />
      ))}
      {groupPoints(points).map(({ steps, points: group }, index) => {
        const List = steps ? "ol" : "ul"
        return (
          <List key={index} className={steps ? "points steps" : "points"}>
            {group.map((point, position) => {
              const events = dated.get(point)
              return (
                <li key={position}>
                  {events ? (
                    <DatedSentence sentence={point} sources={sources} events={events} />
                  ) : (
                    <Cited claim={point} sources={sources}>
                      <Emphasized text={point.text} />
                    </Cited>
                  )}
                </li>
              )
            })}
          </List>
        )
      })}
    </div>
  )
}
