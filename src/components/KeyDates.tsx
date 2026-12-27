import type { CalendarEvent } from "../structure"

const format = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" })
const month = format({ month: "short" })
const day = format({ day: "numeric" })
const fullDate = format({ weekday: "long", month: "long", day: "numeric", year: "numeric" })

/** Pitt ends some names with a period and others without one. */
const withPeriod = (text: string) => `${text.replace(/\.+$/, "")}.`

/** Dates the answer turns on, taken from Pitt's calendar instead of from the written answer. */
export function KeyDates({ events }: { events: CalendarEvent[] }) {
  if (events.length === 0) return null
  return (
    <ul className="facts dates">
      {events.map(({ name, begins, ends, campus, sourceId }) => (
        <li key={`${sourceId} ${name}`}>
          <span className="date-tile" aria-hidden="true">
            <span>{month.format(begins)}</span>
            {day.format(begins)}
          </span>
          <div>
            <p className="date-when">{fullDate.formatRange(begins, ends)}</p>
            <p className="date-name">
              {withPeriod(name)} {withPeriod(campus)}
            </p>
          </div>
        </li>
      ))}
    </ul>
  )
}
