import { EXAMPLES } from "../content"
import { FillIcon } from "./Icons"

type ExamplesProps = {
  /** The question already on screen, which is left out of the list. */
  askedQuestion: string | null
  onPick: (question: string) => void
}

export function Examples({ askedQuestion, onPick }: ExamplesProps) {
  const examples = EXAMPLES.filter(({ question }) => question !== askedQuestion)

  return (
    <section className="examples" aria-labelledby="examples-title">
      <h2 id="examples-title">{askedQuestion === null ? "Start with an example" : "Ask something else"}</h2>
      <ul>
        {examples.map(({ topic, question }) => (
          <li key={topic}>
            <button type="button" onClick={() => onPick(question)}>
              <span className="example-topic">{topic}</span>
              <span className="example-question">{question}</span>
              <FillIcon />
            </button>
          </li>
        ))}
      </ul>
      <p className="coverage">
        Covers public pages on the CS major, prerequisites, deadlines, forms, advising and tutoring at the
        Pittsburgh campus. It can't see open seats or your student record.
      </p>
    </section>
  )
}
