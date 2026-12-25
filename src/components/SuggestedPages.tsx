import type { Source } from "../api"
import { placeInDocument } from "../format"
import { ExternalLink } from "./ExternalLink"

type SuggestedPagesProps = {
  sources: Source[]
}

export function SuggestedPages({ sources }: SuggestedPagesProps) {
  const links = sources.flatMap((source) => [
    { label: `${placeInDocument(source).heading}, ${source.title}`, url: source.url },
    ...source.links,
  ])

  return (
    <>
      <p className="note">These Pitt pages may help.</p>
      <ul className="related-links">
        {links.map((link) => (
          <li key={link.url + link.label}>
            <ExternalLink href={link.url}>{link.label}</ExternalLink>
          </li>
        ))}
      </ul>
    </>
  )
}
