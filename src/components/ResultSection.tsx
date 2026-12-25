import type { ReactNode } from "react"

type ResultSectionProps = {
  title: string
  headingLevel?: "h2" | "p"
  children: ReactNode
}

export function ResultSection({ title, headingLevel: Heading = "h2", children }: ResultSectionProps) {
  return (
    <section className="result-section">
      <Heading className="section-title">{title}</Heading>
      <div className="section-body">{children}</div>
    </section>
  )
}
