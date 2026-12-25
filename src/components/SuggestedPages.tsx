import type { Source } from "../api"
import { ExternalLink } from "./ExternalLink"

type SuggestedPagesProps = {
  sources: Source[]
}

export function SuggestedPages({ sources }: SuggestedPagesProps) {
  const links = sources.flatMap((source) => [
    { label: `${source.section}, ${source.title}`, url: source.url },
    ...source.links,
  ])

  return (
    <>
      <p className="note">These Pitt pages may help.</p>
      <ul className="source-links">
        {links.map((link) => (
          <li key={link.url + link.label}>
            <ExternalLink href={link.url}>{link.label}</ExternalLink>
          </li>
        ))}
      </ul>
    </>
  )
}
