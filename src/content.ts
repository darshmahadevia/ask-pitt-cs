import type { Failure, Mode, Reason } from "./api"

export const GROQ_DATA_URL = "https://console.groq.com/docs/your-data"
export const EVALUATION_URL =
  "https://github.com/darshmahadevia/ask-pitt-cs/blob/main/evaluation/README.md"
export const ADVISING_URL = "https://www.sci.pitt.edu/student-resources/academic-advising"

export const EXAMPLES = [
  {
    label: "Internship as capstone",
    question: "Can my internship count as both my capstone and an upper-level CS elective?",
  },
  {
    label: "CS 0445 help",
    question: "Where can I get free help with CS 0445? Do I need an appointment?",
  },
  {
    label: "How to withdraw",
    question: "When and how do I withdraw from a full-term CS class in Spring 2027?",
  },
  {
    label: "CS 1501 prereqs",
    question: "I got a C in both CS 0445 and MATH 0480. Do I meet the CS 1501 prerequisites?",
  },
  {
    label: "Do W grades count?",
    question: "Does a withdrawal in Fall 2026 count as a course attempt?",
  },
] as const

/** Shown in turn inside the empty box, to suggest what is worth asking. */
export const HINTS = [
  "When can I withdraw?",
  "Who can take CS 1550?",
  "Are there student jobs?",
  "Where can I get tutoring?",
  "Does retaking a class replace the grade?",
  "How do I declare CS?",
] as const

export const CAN_ANSWER = [
  "CS major, minor and capstone rules",
  "Prerequisites and course pairings",
  "Registration, withdrawals and retakes",
  "Grades and academic standing",
  "Transfers, double majors, graduation",
  "Campus jobs, clubs and who to contact",
] as const

export const CANNOT_ANSWER = [
  "Open seats, class times or instructors",
  "Your grades or student record",
  "Scholarships, financial aid or housing",
  "Other majors, graduate programs or campuses",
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
  rejected: "The question couldn't be read. Reword it, then ask again.",
  server: "The search isn't responding. Try again in a moment.",
}
