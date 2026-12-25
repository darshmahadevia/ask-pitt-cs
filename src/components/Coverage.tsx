import { CAN_ANSWER, CANNOT_ANSWER } from "../content"
import { CheckIcon, CrossIcon } from "./Icons"

/** Sets expectations before the first question, so nobody has to find the limits by hitting them. */
export function Coverage() {
  return (
    <section className="scope" aria-labelledby="scope-title">
      <h2 id="scope-title">What it knows</h2>
      <div className="scope-lists">
        <div>
          <h3>It can answer</h3>
          <ul>
            {CAN_ANSWER.map((topic) => (
              <li key={topic}>
                <CheckIcon />
                {topic}
              </li>
            ))}
          </ul>
        </div>
        <div className="out">
          <h3>It can't see</h3>
          <ul>
            {CANNOT_ANSWER.map((topic) => (
              <li key={topic}>
                <CrossIcon />
                {topic}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
