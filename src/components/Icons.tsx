import type { ReactNode } from "react"

function Icon({ className = "icon", children }: { className?: string; children: ReactNode }) {
  return (
    <svg className={className} viewBox="0 0 16 16" aria-hidden="true">
      {children}
    </svg>
  )
}

export const ArrowIcon = () => (
  <Icon className="icon arrow">
    <path d="M3 8h9.5M8.75 4 12.75 8l-4 4" />
  </Icon>
)

export const NewTabIcon = () => (
  <Icon>
    <path d="M5 11l6-6M5.5 5H11v5.5" />
  </Icon>
)

/** Symmetric about its center, so flipping it lands exactly on the opposite arrow. */
export const ChevronIcon = () => (
  <Icon className="icon chevron">
    <path d="M3.5 5.75 8 10.25l4.5-4.5" />
  </Icon>
)

export const NewChatIcon = () => (
  <Icon>
    <path d="M8 3v10M3 8h10" />
  </Icon>
)

export const CopyIcon = () => (
  <Icon>
    <path d="M5.5 5.5h7v7h-7zM10.5 5.5v-2h-7v7h2" />
  </Icon>
)

export const QuestionIcon = () => (
  <Icon>
    <path strokeLinecap="round" d="M5.25 5.5a2.75 2.75 0 1 1 4.1 2.4C8.5 8.4 8 8.9 8 9.75M8 12.75h.01" />
  </Icon>
)

export const CheckIcon = () => (
  <Icon>
    <path d="m3.5 8.5 3 3 6-7" />
  </Icon>
)

export const CrossIcon = () => (
  <Icon>
    <path d="m4.5 4.5 7 7m0-7-7 7" />
  </Icon>
)
