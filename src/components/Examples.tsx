import { EXAMPLES } from "../content"
import { keepTogether } from "../format"

export type AskExample = (question: string, origin: HTMLElement) => void

type ExamplesProps = {
  /** Questions already on screen, which are left out. */
  asked?: string[]
  limit?: number
  onAsk: AskExample
}

/** Ready-made questions. The label is short, and the full question is what gets asked. */
export function Examples({ asked = [], limit = EXAMPLES.length, onAsk }: ExamplesProps) {
  const examples = EXAMPLES.filter(({ question }) => !asked.includes(question)).slice(0, limit)
  if (examples.length === 0) return null
  return (
    <ul className="examples" aria-label="Example questions">
      {examples.map(({ label, question }) => (
        <li key={question}>
          <button
            type="button"
            aria-label={`${label}: ${question}`}
            title={question}
            onClick={(event) => onAsk(question, event.currentTarget)}
          >
            {keepTogether(label)}
          </button>
        </li>
      ))}
    </ul>
  )
}
