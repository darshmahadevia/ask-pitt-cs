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
  openIds: string[]
  onOpenIdsChange: (ids: string[]) => void
  /** Shows the start of each closed passage, for when the passages are the answer. */
  showPreviews: boolean
}

export function SourceList({ sources, openIds, onOpenIdsChange, showPreviews }: SourceListProps) {
  return (
    <Accordion className="sources" multiple hiddenUntilFound value={openIds} onValueChange={onOpenIdsChange}>
      {sources.map((source, index) => (
        <SourceItem
          key={source.id}
          source={source}
          number={index + 1}
          showPreview={showPreviews}
        />
      ))}
    </Accordion>
  )
}

type SourceItemProps = {
  source: Source
  number: number
  showPreview: boolean
}

function SourceItem({ source, number, showPreview }: SourceItemProps) {
  const { heading, location } = placeInDocument(source)

  return (
    <AccordionItem className="source" value={source.id}>
      <AccordionHeader>
        <AccordionTrigger className="source-trigger">
          <span className="marker">
            <span className="visually-hidden">Source </span>
            {number}
          </span>
          <span className="source-heading">
            <span className="source-section">{keepTogether(heading)}</span>
            <span className="source-title">{location}</span>
          </span>
          <ChevronIcon />
          {showPreview && (
            <span className="source-preview" aria-hidden="true">
              <span>
                <span>{passageText(source.text)}</span>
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
