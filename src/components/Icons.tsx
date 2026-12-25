/** Points up to the question box, where a chosen example goes. */
export function FillIcon() {
  return (
    <svg className="icon" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" />
    </svg>
  )
}

export function NewTabIcon() {
  return (
    <svg className="icon" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M5 11l6-6M5.5 5H11v5.5" />
    </svg>
  )
}

/** Symmetric about its center, so flipping it lands exactly on the opposite arrow. */
export function ChevronIcon() {
  return (
    <svg className="icon chevron" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3.5 5.75 8 10.25l4.5-4.5" />
    </svg>
  )
}
