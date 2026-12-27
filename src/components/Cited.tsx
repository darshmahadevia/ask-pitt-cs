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
  /** Whether Pitt's words show from the start, under a line that already names the page. */
  opened?: boolean
  /** The claim's words, when some of them are set apart, or what to say in place of them. */
  children?: ReactNode
}

/**
 * A statement and the lit windows after it. Each one opens what Pitt says, under the statement or, where the
 * page is wide enough, beside it in the margin.
 */
export function Cited({ claim, sources, className, opened, children }: CitedProps) {
  const [openIds, setOpenIds] = useState<string[]>(opened ? claim.source_ids : [])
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
    <div ref={ref} className="cited">
      <p className={className}>
        {children ?? keepTogether(claim.text)}
        {cited.map(({ source, number, panelId, open }, index) => (
          <span className="citation" key={source.id}>
            {/* The first stays with the last word. The rest may go on to a new line. */}
            {index === 0 && "\u00a0"}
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
            <Evidence claim={claim.text} source={source} named={opened} />
          </CollapsiblePanel>
        </Collapsible>
      ))}
    </div>
  )
}
