import { Menu, MenuContent, MenuItem, MenuTrigger } from "@ui-sdk/react/menu"
import { useState } from "react"
import { EXAMPLES } from "../content"
import { keepTogether } from "../format"
import { ChevronIcon } from "./Icons"

type ExampleMenuProps = {
  onAsk: (question: string) => void
}

/** Ready-made questions, folded away under the box on the first screen. */
export function ExampleMenu({ onAsk }: ExampleMenuProps) {
  const [chosen, setChosen] = useState(false)
  function ask(question: string) {
    setChosen(true)
    onAsk(question)
  }
  return (
    <Menu onAction={ask}>
      <MenuTrigger className="button quiet examples-button">
        Examples
        <ChevronIcon />
      </MenuTrigger>
      {/* Asking one leaves this screen, and App.tsx decides where focus goes. */}
      <MenuContent
        className="examples-menu"
        align="start"
        sideOffset={8}
        collisionPadding={12}
        finalFocus={chosen ? "none" : undefined}
      >
        {EXAMPLES.map(({ question }) => (
          <MenuItem key={question} value={question} className="example">
            {keepTogether(question)}
          </MenuItem>
        ))}
      </MenuContent>
    </Menu>
  )
}

type SuggestionsProps = {
  /** Questions already on screen, which are left out. */
  asked: string[]
  limit: number
  onAsk: (question: string) => void
}

/** What to ask next. They wait on the student's side of a thread, as messages ready to send. */
export function Suggestions({ asked, limit, onAsk }: SuggestionsProps) {
  const examples = EXAMPLES.filter(({ question }) => !asked.includes(question)).slice(0, limit)
  if (examples.length === 0) return null
  return (
    <section className="next">
      <h3 className="visually-hidden">Ask next</h3>
      <ul className="examples">
        {examples.map(({ question }) => (
          <li key={question}>
            <button type="button" className="button quiet" onClick={() => onAsk(question)}>
              {keepTogether(question)}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
