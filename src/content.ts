import type { Failure, Mode, Reason } from "./api"

export const GROQ_DATA_URL = "https://console.groq.com/docs/your-data"
export const ADVISING_URL = "https://www.sci.pitt.edu/student-resources/academic-advising"

export const EXAMPLES = [
  {
    topic: "Internships",
    question: "Can my internship count as both my capstone and an upper-level CS elective?",
  },
  {
    topic: "Withdrawal",
    question: "When and how do I withdraw from a full-term CS class in Spring 2027?",
  },
  {
    topic: "Prerequisites",
    question: "I got a C in both CS 0445 and MATH 0480. Do I meet the CS 1501 prerequisites?",
  },
  {
    topic: "Tutoring",
    question: "Where can I get free help with CS 0445? Do I need an appointment?",
  },
  {
    topic: "Course attempts",
    question: "Does a withdrawal in Fall 2026 count as a course attempt?",
  },
] as const

export const MODE_TITLES: Record<Mode, string> = {
  answer: "Answer",
  partial: "Partial answer",
  conflict: "Pages disagree",
  sources: "Sources only",
  no_match: "No match",
}

const SOURCES_ONLY_DEFAULT = "These Pitt passages match your question best, closest first."

/** Why the reader is seeing passages in place of a written answer. */
export const SOURCES_ONLY_NOTES: Record<Reason, string> = {
  unavailable: `Written answers are unavailable right now. ${SOURCES_ONLY_DEFAULT}`,
  limit: `This question ran into a limit on written answers. ${SOURCES_ONLY_DEFAULT}`,
  invalid: `The written answer didn't match its sources, so it isn't shown. ${SOURCES_ONLY_DEFAULT}`,
  insufficient: "These Pitt passages are related, but they may not settle your question.",
}

export function sourcesOnlyNote(reason: Reason | null): string {
  return reason ? SOURCES_ONLY_NOTES[reason] : SOURCES_ONLY_DEFAULT
}

export const FAILURE_MESSAGES: Record<Failure, string> = {
  offline: "You're offline. Reconnect, then try again.",
  timeout: "The search took too long to respond. Try again.",
  busy: "Too many questions came from your network at once. Wait a minute, then try again.",
  rejected: "The question couldn't be read. Edit it, then ask again.",
  server: "The search isn't responding. Your question is still in the box, so try again in a moment.",
}
