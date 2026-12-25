import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@ui-sdk/react/accordion"
import type { Source } from "../api"
import { keepTogether, originalLabel, passageText, placeInDocument, provenance } from "../format"
import { ExternalLink } from "./ExternalLink"
import { ChevronIcon, NewTabIcon } from "./Icons"

type SourceListProps = {
  sources: Source[]
  /** Keeps ids apart when several answers are on the page. */
  elementId: (number: number) => string
  openIds: string[]
  onOpenIdsChange: (ids: string[]) => void
  /** The source most recently opened from a citation. */
  citedId: string | null
  /** Shows the start of each closed passage, for when the passages are the answer. */
  showPreviews: boolean
}

export function SourceList({
  sources,
  elementId,
  openIds,
  onOpenIdsChange,
  citedId,
  showPreviews,
}: SourceListProps) {
  return (
    <Accordion
      className="sources"
      multiple
      hiddenUntilFound
      value={openIds}
      onValueChange={onOpenIdsChange}
    >
      {sources.map((source, index) => (
        <SourceItem
          key={source.id}
          source={source}
          number={index + 1}
          elementId={elementId(index + 1)}
          cited={source.id === citedId}
          showPreview={showPreviews}
        />
      ))}
    </Accordion>
  )
}

type SourceItemProps = {
  source: Source
  number: number
  elementId: string
  cited: boolean
  showPreview: boolean
}

function SourceItem({ source, number, elementId, cited, showPreview }: SourceItemProps) {
  const { heading, location } = placeInDocument(source)

  return (
    <AccordionItem id={elementId} className="source" value={source.id} data-cited={cited || undefined}>
      <AccordionHeader className="source-header">
        <AccordionTrigger className="source-trigger">
          <span className="marker">
            <span className="visually-hidden">Source </span>
            {number}
          </span>
          <span className="source-heading">
            <span className="source-section">
              <span className="mark">{keepTogether(heading)}</span>
            </span>
            <span className="source-title">{location}</span>
          </span>
          <ChevronIcon />
          {showPreview && (
            <span className="source-preview" aria-hidden="true">
              <span>
                <span>{source.text}</span>
              </span>
            </span>
          )}
        </AccordionTrigger>
      </AccordionHeader>
      <AccordionPanel className="source-panel">
        <div className="source-body">
          <p className="passage">{passageText(source.text)}</p>
          <div className="origin">
            <p className="original">
              <ExternalLink href={source.url}>
                {originalLabel(source.url)}
                <NewTabIcon />
              </ExternalLink>
            </p>
            <p className="provenance">{provenance(source)}</p>
          </div>
          {source.links.length > 0 && (
            <ul className="related-links">
              {source.links.map((link) => (
                <li key={link.url + link.label}>
                  <ExternalLink href={link.url}>{link.label}</ExternalLink>
                </li>
              ))}
            </ul>
          )}
        </div>
      </AccordionPanel>
    </AccordionItem>
  )
}
