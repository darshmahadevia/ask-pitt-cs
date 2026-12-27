import type { Claim, Source } from "../api"
import { keepTogether } from "../format"
import { type CalendarEvent, datePhrases } from "../structure"
import { Cited } from "./Cited"

const format = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" })
const weekday = format({ weekday: "long" })
const longDate = format({ month: "long", day: "numeric", year: "numeric" })

type KeyDatesProps = {
  events: CalendarEvent[]
  sources: Source[]
}

/** Dates the answer turns on, taken from Pitt's calendar instead of from the written answer. */
export function KeyDates({ events, sources }: KeyDatesProps) {
  if (events.length === 0) return null
  return (
    <ul className="dates">
      {events.map(({ name, begins, ends, campus, sourceId }) => (
        <li key={`${sourceId} ${name}`}>
          <Cited
            className="date"
            // What the calendar row says, so that its line is the one marked.
            claim={{ text: `${name} ${longDate.format(begins)} ${longDate.format(ends)}`, source_ids: [sourceId] }}
            sources={sources}
          >
            <Day date={begins} />
            {+ends !== +begins && (
              <>
                {" "}
                <Day date={ends} until />
              </>
            )}{" "}
            <span className="date-name">
              {withoutStop(name)}. {withoutStop(campus)}.
            </span>
          </Cited>
        </li>
      ))}
    </ul>
  )
}

type DatedSentenceProps = {
  sentence: Claim
  sources: Source[]
  /** The events whose dates it gives. */
  events: CalendarEvent[]
}

/** A sentence that says when something is, with its dates set large, over what else Pitt's calendar says of them. */
export function DatedSentence({ sentence, sources, events }: DatedSentenceProps) {
  const { text } = sentence
  let end = 0
  const parts = events
    .flatMap((event) => datePhrases(text, event))
    .sort((a, b) => a.start - b.start)
    .flatMap((phrase) => {
      if (phrase.start < end) return []
      const before = text.slice(end, phrase.start)
      const stop = /^[.,;]?/.exec(text.slice(phrase.end))![0]
      end = phrase.end + stop.length
      return (
        <span key={phrase.start}>
          <span className="date-lead-in">{keepTogether(before)}</span>
          <span className="date-when">{keepTogether(text.slice(phrase.start, end))}</span>
        </span>
      )
    })
  return (
    <div className="dates">
      <Cited className="date sentence" claim={sentence} sources={sources}>
        {parts}
        {keepTogether(text.slice(end))}{" "}
        <span className="date-name">{unsaid(text, events).join(" ")}</span>
      </Cited>
    </div>
  )
}

/** What Pitt's calendar adds to a sentence: weekdays, a date or year it leaves out, the event's name and campus. */
function unsaid(text: string, events: CalendarEvent[]): string[] {
  const campuses = new Set(events.map(({ campus }) => `${withoutStop(campus)}.`))
  const rows = events.flatMap((event) => {
    const { name, begins, ends } = event
    const phrases = datePhrases(text, event)
    const says = (date: "begins" | "ends") => phrases.some(({ gives }) => gives.includes(date))
    const hasYear = phrases.some(({ start, end }) => /\d{4}|\/\d\d$/.test(text.slice(start, end)))
    const year = hasYear ? "" : `, ${begins.getUTCFullYear()}`
    const days =
      +begins === +ends
        ? `${weekday.format(begins)}${year}.`
        : says("begins") && says("ends")
          ? `${weekday.format(begins)} to ${weekday.format(ends)}${year}.`
          : says("begins")
            ? `Ends ${weekday.format(ends)}, ${longDate.format(ends)}.`
            : `Begins ${weekday.format(begins)}, ${longDate.format(begins)}.`
    // With two events in a sentence, each weekday needs its name.
    if (events.length > 1) return `${withoutStop(name)}: ${days}`
    return names(text, name) ? days : [days, `${withoutStop(name)}.`]
  })
  return [...rows, ...campuses]
}

/** Whether a sentence already uses most of the words in an event's name. */
function names(text: string, name: string): boolean {
  const words = name.toLowerCase().match(/[a-z]{4,}/g) ?? []
  const said = text.toLowerCase()
  return words.filter((word) => said.includes(word)).length * 2 > words.length
}

function Day({ date, until }: { date: Date; until?: boolean }) {
  return (
    <span className="day">
      <span className="weekday">
        {until && "to "}
        {weekday.format(date)}
        <span className="visually-hidden">, </span>
      </span>
      <span className="date-when">{longDate.format(date)}</span>
    </span>
  )
}

const withoutStop = (text: string) => text.replace(/[.]+$/, "")
