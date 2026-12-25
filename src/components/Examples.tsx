import { EXAMPLES } from "../content"

type ExamplesProps = {
  asked: boolean
  onPick: (question: string) => void
}

export function Examples({ asked, onPick }: ExamplesProps) {
  return (
    <section className="examples" aria-labelledby="examples-title">
      <h2 id="examples-title">{asked ? "Ask something else" : "Start with an example"}</h2>
      <ul>
        {EXAMPLES.map(({ topic, question }) => (
          <li key={topic}>
            <button type="button" onClick={() => onPick(question)}>
              <span className="example-topic">{topic}</span>
              <span className="example-question">
                <span className="mark">{question}</span>
              </span>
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
