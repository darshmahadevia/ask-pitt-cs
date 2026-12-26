import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@ui-sdk/react/popover"
import { Coverage } from "./Coverage"
import { CrossIcon, QuestionIcon } from "./Icons"

/** A question mark in the corner of the first screen that says what the site can do. */
export function Help() {
  return (
    <Popover>
      <PopoverTrigger className="help-button" aria-label="What you can ask">
        <QuestionIcon />
      </PopoverTrigger>
      <PopoverContent className="help" side="bottom" align="end" sideOffset={8} collisionPadding={12}>
        <PopoverTitle className="help-title">What you can ask</PopoverTitle>
        <PopoverDescription className="help-intro">
          Ask in your own words. Every answer links to the Pitt page behind it.
        </PopoverDescription>
        <Coverage />
        <PopoverClose className="help-close" aria-label="Close">
          <CrossIcon />
        </PopoverClose>
      </PopoverContent>
    </Popover>
  )
}
