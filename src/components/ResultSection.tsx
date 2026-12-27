import type { ReactNode } from "react"
import { Window } from "./Window"

type ResultSectionProps = {
  title: string
  /** One window for each voice, lit as far as it settles the question. */
  windows?: readonly number[]
  /** For a plain answer, where its place under the question says enough to anyone who can see it. */
  hideTitle?: boolean
  children: ReactNode
}

export function ResultSection({ title, windows = [], hideTitle, children }: ResultSectionProps) {
  return (
    <section className="result-section">
      <div className={hideTitle ? "visually-hidden" : "section-head"}>
        {windows.map((lit, index) => (
          <Window key={index} lit={lit} />
        ))}
        <h3 className="section-title">{title}</h3>
      </div>
      <div className="section-body">{children}</div>
    </section>
  )
}
