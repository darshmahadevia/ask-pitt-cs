import type { ReactNode } from "react"

type ResultSectionProps = {
  title: string
  /** For a plain answer, where its place under the question says enough to anyone who can see it. */
  hideTitle?: boolean
  /** Sits across from the title. */
  action?: ReactNode
  children: ReactNode
}

export function ResultSection({ title, hideTitle, action, children }: ResultSectionProps) {
  return (
    <section className="result-section">
      <div className={hideTitle ? "visually-hidden" : "section-head"}>
        <h3 className="section-title">{title}</h3>
        {action}
      </div>
      <div className="section-body">{children}</div>
    </section>
  )
}
