import type { ReactNode } from "react"

type ExternalLinkProps = {
  href: string
  className?: string
  children: ReactNode
}

/** Opens a new tab because an answer isn't saved and would be lost on navigation. */
export function ExternalLink({ href, className, children }: ExternalLinkProps) {
  return (
    <a href={href} className={className} target="_blank" rel="noreferrer">
      {children}
      <span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  )
}
