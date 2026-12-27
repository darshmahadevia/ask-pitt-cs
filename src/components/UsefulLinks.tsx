import type { SourceLink } from "../api"
import { ExternalLink } from "./ExternalLink"
import { NewTabIcon } from "./Icons"

/** Forms, bookings and pages to go to next. */
export function UsefulLinks({ links }: { links: SourceLink[] }) {
  if (links.length === 0) return null
  return (
    <ul className="useful-links" aria-label="Useful links">
      {links.map(({ label, url }) => (
        <li key={url}>
          <ExternalLink href={url} className="useful-link">
            {label}
            <NewTabIcon />
          </ExternalLink>
        </li>
      ))}
    </ul>
  )
}
