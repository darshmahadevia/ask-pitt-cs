import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@ui-sdk/react/popover"
import { EVALUATION_URL, GROQ_DATA_URL } from "../content"
import { Coverage } from "./Coverage"
import { ExternalLink } from "./ExternalLink"
import { CrossIcon, QuestionIcon } from "./Icons"

/** A question mark in the corner that says what the site can do and where a question goes. */
export function Help() {
  return (
    <Popover>
      <PopoverTrigger className="help-button" aria-label="What you can ask">
        <QuestionIcon />
      </PopoverTrigger>
      <PopoverContent className="help" side="bottom" align="end" sideOffset={8} collisionPadding={12} initialFocus="content">
        <PopoverClose className="help-close" aria-label="Close">
          <CrossIcon />
        </PopoverClose>
        <PopoverTitle className="help-title">What you can ask</PopoverTitle>
        <PopoverDescription className="help-intro">
          Ask in your own words. Every answer links to the Pitt page behind it.
        </PopoverDescription>
        <Coverage />
        <div className="help-note">
          <h3>How often it's right</h3>
          <p>
            In a test of 130 questions, a small AI model on a laptop, using this site's search, got 79 fully right
            and 16 wrong. The site itself runs larger models that haven't had this test. Open the source before you
            rely on an answer. <ExternalLink href={EVALUATION_URL}>See the results</ExternalLink>
          </p>
        </div>
        <div className="help-note">
          <h3>Your privacy</h3>
          <p>
            Ask Pitt CS doesn't save your questions. To write an answer, it sends your question and matching public
            Pitt text to <ExternalLink href={GROQ_DATA_URL}>Groq</ExternalLink>, an AI service. Leave out names,
            student IDs and private records.
          </p>
        </div>
      </PopoverContent>
    </Popover>
  )
}
