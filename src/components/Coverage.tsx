import { CAN_ANSWER, CANNOT_ANSWER } from "../content"
import { CheckIcon, CrossIcon } from "./Icons"

/** What can be asked and what can't, so nobody has to find the limits by hitting them. */
export function Coverage() {
  return (
    <div className="coverage">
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
  )
}
