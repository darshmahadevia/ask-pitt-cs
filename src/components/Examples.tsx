import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/react/collapsible"
import { EXAMPLES } from "../content"
import { keepCourseCodes } from "../format"
import { ChevronIcon, FillIcon } from "./Icons"

type ExampleListProps = {
  /** The question already on screen, which is left out of the list. */
  askedQuestion?: string
  onPick: (question: string) => void
}

/** The first visit, where the examples show what the site is for. */
export function StarterExamples({ onPick }: ExampleListProps) {
  return (
    <section className="starters" aria-labelledby="starters-title">
      <h2 id="starters-title">Start with an example</h2>
      <ExampleList onPick={onPick} />
      <Coverage />
    </section>
  )
}

type MoreExamplesProps = ExampleListProps & {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Once a question is asked, the same examples wait behind one quiet control. */
export function MoreExamples({ open, onOpenChange, ...list }: MoreExamplesProps) {
  return (
    <Collapsible className="more" open={open} onOpenChange={onOpenChange}>
      <h2>
        <CollapsibleTrigger className="more-trigger">
          Ask something else
          <ChevronIcon />
        </CollapsibleTrigger>
      </h2>
      <CollapsiblePanel className="more-panel" hiddenUntilFound>
        <ExampleList {...list} />
        <Coverage />
      </CollapsiblePanel>
    </Collapsible>
  )
}

function ExampleList({ askedQuestion, onPick }: ExampleListProps) {
  return (
    <ul className="examples">
      {EXAMPLES.filter((question) => question !== askedQuestion).map((question) => (
        <li key={question}>
          <button type="button" onClick={() => onPick(question)}>
            {keepCourseCodes(question)}
            <FillIcon />
          </button>
        </li>
      ))}
    </ul>
  )
}

function Coverage() {
  return (
    <p className="coverage">
      Covers public pages on the CS major, prerequisites, deadlines, forms, advising and tutoring at the
      Pittsburgh campus. It can't see open seats or your student record.
    </p>
  )
}
