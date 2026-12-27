import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@ui-sdk/react/accordion"
import type { Source } from "../api"
import { keepTogether, passageText, pdfPage, placeInDocument, provenance, siteOf } from "../format"
import { ExternalLink } from "./ExternalLink"
import { ChevronIcon, NewTabIcon } from "./Icons"

type SourceListProps = {
  sources: Source[]
  /** The passage to show from the start. */
  openId?: string
}

/** Passages to read when there is no written answer. The rest show how they begin. */
export function SourceList({ sources, openId }: SourceListProps) {
  return (
    <Accordion className="sources" multiple hiddenUntilFound defaultValue={openId ? [openId] : []}>
      {sources.map((source, index) => (
        <SourceItem key={source.id} source={source} number={index + 1} />
      ))}
    </Accordion>
  )
}

function SourceItem({ source, number }: { source: Source; number: number }) {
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
          <span className="source-preview" aria-hidden="true">
            <span>
              <span>{passageText(source.text)}</span>
            </span>
          </span>
        </AccordionTrigger>
      </AccordionHeader>
      <AccordionPanel className="source-panel">
        <div className="source-body">
          <p className="passage">{passageText(source.text)}</p>
          <div className="origin">
            <ExternalLink href={source.url} className="origin-link">
              Open on {siteOf(source.url)}
              <NewTabIcon />
            </ExternalLink>
            <p className="provenance">{[pdfPage(source.url), provenance(source)].filter(Boolean).join(" · ")}</p>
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
