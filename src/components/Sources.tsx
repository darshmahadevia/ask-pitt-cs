import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/react/collapsible"
import { type ReactNode, useRef } from "react"
import type { Source, SourceLink } from "../api"
import { followIntoView } from "../motion"
import { ExternalLink } from "./ExternalLink"
import { ChevronIcon } from "./Icons"
import { Origin } from "./Origin"

type SourcesProps = {
  sources: Source[]
  /** Links the reply already gives, which aren't given again. */
  shown: SourceLink[]
  /** What else can be done with the reply, beside the button that shows its sources. */
  children: ReactNode
}

/** Every page behind a reply, one press away. What each one says opens from the citations, where it is used. */
export function Sources({ sources, shown, children }: SourcesProps) {
  const ref = useRef<HTMLDivElement>(null)
  const given = new Set([...shown, ...sources].map(({ url }) => url))
  const related = [...new Map(sources.flatMap(({ links }) => links).map((link) => [link.url, link])).values()].filter(
    ({ url }) => !given.has(url),
  )
  return (
    <Collapsible
      ref={ref}
      onOpenChange={(open: boolean) => {
        if (open && ref.current) followIntoView(ref.current)
      }}
    >
      <div className="reply-actions">
        <CollapsibleTrigger className="button quiet show-sources">
          {sources.length === 1 ? "1 source" : `${sources.length} sources`}
          <ChevronIcon />
        </CollapsibleTrigger>
        {children}
      </div>
      {/* Stays findable with the browser's own search while it is closed. */}
      <CollapsiblePanel className="sources-panel" hiddenUntilFound>
        <ol className="source-links">
          {sources.map((source, index) => (
            <li key={source.id}>
              <span className="marker" aria-hidden="true">
                {index + 1}
              </span>
              <Origin source={source} />
            </li>
          ))}
        </ol>
        {related.length > 0 && (
          <ul className="related-links" aria-label="Related pages">
            {related.map(({ label, url }) => (
              <li key={url}>
                <ExternalLink href={url}>{label}</ExternalLink>
              </li>
            ))}
          </ul>
        )}
      </CollapsiblePanel>
    </Collapsible>
  )
}
