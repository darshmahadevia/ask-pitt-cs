import { Collapsible, CollapsiblePanel } from "@ui-sdk/react/collapsible"
import { type ReactNode, useId, useRef, useState } from "react"
import type { Claim, Source } from "../api"
import { keepTogether, placeInDocument } from "../format"
import { followIntoView } from "../motion"
import { Evidence } from "./Evidence"

type CitedProps = {
  claim: Claim
  sources: Source[]
  className?: string
  /** What to say in place of the claim's own words. */
  children?: ReactNode
}

/** A statement and the lit windows after it. Each one opens what Pitt says right under the statement. */
export function Cited({ claim, sources, className, children }: CitedProps) {
  const [openIds, setOpenIds] = useState<string[]>([])
  const ref = useRef<HTMLDivElement>(null)
  const id = useId()
  const cited = sources.flatMap((source, index) =>
    claim.source_ids.includes(source.id)
      ? [{ source, number: index + 1, panelId: `${id}-${index}`, open: openIds.includes(source.id) }]
      : [],
  )

  function toggle(sourceId: string, open: boolean) {
    setOpenIds((ids) => (open ? ids.filter((other) => other !== sourceId) : [...ids, sourceId]))
    if (!open && ref.current) followIntoView(ref.current)
  }

  return (
    <div ref={ref}>
      <p className={className}>
        {children ?? keepTogether(claim.text)}
        {cited.map(({ source, number, panelId, open }) => (
          <span className="citation" key={source.id}>
            {"\u00a0"}
            <button
              type="button"
              className="marker"
              aria-label={`Source ${number}, ${placeInDocument(source).heading}`}
              aria-expanded={open}
              aria-controls={open ? panelId : undefined}
              onClick={() => toggle(source.id, open)}
            >
              {number}
            </button>
          </span>
        ))}
      </p>
      {cited.map(({ source, panelId, open }) => (
        <Collapsible key={source.id} open={open}>
          <CollapsiblePanel className="evidence-panel" id={panelId}>
            <Evidence claim={claim.text} source={source} />
          </CollapsiblePanel>
        </Collapsible>
      ))}
    </div>
  )
}
