import {
  Popover,
  PopoverClose,
  PopoverContent,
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
      <PopoverTrigger className="button quiet help-button" aria-label="What you can ask">
        <QuestionIcon />
        <span className="help-words">What you can ask</span>
      </PopoverTrigger>
      <PopoverContent className="help" side="bottom" align="end" sideOffset={8} collisionPadding={12} initialFocus="content">
        <PopoverClose className="button quiet help-close" aria-label="Close">
          <CrossIcon />
        </PopoverClose>
        <PopoverTitle className="help-title">What you can ask</PopoverTitle>
        <Coverage />
        <div className="help-note">
          <h3>How often it's right</h3>
          <p>
            A smaller AI than this site's got 79 of 130 test questions fully right and 16 wrong.{" "}
            <ExternalLink href={EVALUATION_URL}>See the results</ExternalLink>
          </p>
        </div>
        <div className="help-note">
          <h3>Your privacy</h3>
          <p>
            Questions aren't saved here. They go to{" "}
            <ExternalLink href={GROQ_DATA_URL}>an AI service</ExternalLink>, so leave out names, student IDs and
            private records.
          </p>
        </div>
      </PopoverContent>
    </Popover>
  )
}
