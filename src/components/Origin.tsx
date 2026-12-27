import type { ReactNode } from "react"
import type { Source } from "../api"
import { keepTogether, pdfPage, placeInDocument, provenance } from "../format"
import { ExternalLink } from "./ExternalLink"
import { NewTabIcon } from "./Icons"

type OriginProps = {
  source: Source
  /** Whether the document is already named above the passage. */
  named?: boolean
  /** Another thing to do with the passage. */
  children?: ReactNode
}

/** Where a passage comes from, in one link and one line: its name leads to it. */
export function Origin({ source, named, children }: OriginProps) {
  const { heading, location } = placeInDocument(source)
  const title = location.split(" › ")[0]!.replace(/\.$/, "")
  return (
    <div className="origin">
      <ExternalLink href={source.url} className="origin-link">
        {keepTogether(heading)}
        <NewTabIcon />
      </ExternalLink>
      {children}
      <p className="provenance">
        {[!named && title !== heading && title, pdfPage(source.url), provenance(source)].filter(Boolean).join(" · ")}
      </p>
    </div>
  )
}
