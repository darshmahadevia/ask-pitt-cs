import type { AccordionController } from "@ui-sdk/core/accordion"
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@ui-sdk/react/accordion"
import type { Source } from "../api"
import { keepCourseCodes, originalLabel, passageText, placeInDocument, provenance } from "../format"
import { ExternalLink } from "./ExternalLink"
import { ChevronIcon, NewTabIcon } from "./Icons"

type SourceListProps = {
  sources: Source[]
  controller: AccordionController<string>
  openIds: string[]
  onOpenIdsChange: (ids: string[]) => void
  /** The source most recently opened from a citation. */
  citedId: string | null
  /** Shows the start of each closed passage, for when the passages are the answer. */
  showPreviews: boolean
}

export function SourceList({
  sources,
  controller,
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
      controller={controller}
      value={openIds}
      onValueChange={onOpenIdsChange}
    >
      {sources.map((source, index) => (
        <SourceItem
          key={source.id}
          source={source}
          number={index + 1}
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
  cited: boolean
  showPreview: boolean
}

function SourceItem({ source, number, cited, showPreview }: SourceItemProps) {
  const elementId = `source-${number}`
  const { heading, location } = placeInDocument(source)

  function revealWhenCited(open: boolean) {
    if (open && cited) document.getElementById(elementId)?.scrollIntoView({ block: "nearest" })
  }

  return (
    <AccordionItem
      id={elementId}
      className="source"
      value={source.id}
      data-cited={cited || undefined}
      onOpenChangeComplete={revealWhenCited}
    >
      <AccordionHeader className="source-header">
        <AccordionTrigger className="source-trigger">
          <span className="marker">
            <span className="visually-hidden">Source </span>
            {number}
          </span>
          <span className="source-heading">
            <span className="source-section">
              <span className="mark">{keepCourseCodes(heading)}</span>
            </span>
            <span className="source-title">{location}</span>
          </span>
          <ChevronIcon />
          {showPreview && (
            <span className="source-preview" aria-hidden="true">
              <span>{source.text}</span>
            </span>
          )}
        </AccordionTrigger>
      </AccordionHeader>
      <AccordionPanel className="source-panel">
        <div className="source-body">
          <p className="passage">{passageText(source.text)}</p>
          <p className="provenance">{provenance(source)}</p>
          <p className="original">
            <ExternalLink href={source.url}>
              {originalLabel(source.url)}
              <NewTabIcon />
            </ExternalLink>
          </p>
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
