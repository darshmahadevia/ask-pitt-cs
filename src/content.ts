import type { Failure, Mode, Reason } from "./api"

export const GROQ_DATA_URL = "https://console.groq.com/docs/your-data"
export const EVALUATION_URL =
  "https://github.com/darshmahadevia/ask-pitt-cs/blob/main/evaluation/README.md"
export const ADVISING_URL = "https://www.sci.pitt.edu/student-resources/academic-advising"

export const EXAMPLES = [
  { question: "Can my internship count as both my capstone and an upper-level CS elective?" },
  { question: "How do I book CS peer tutoring?" },
  { question: "When and how do I withdraw from a full-term CS class in Spring 2027?" },
  { question: "What are the prerequisites for CS 1501?" },
  { question: "Does a withdrawal in Fall 2026 count as a course attempt?" },
] as const

/** Shown in turn inside the empty box, to suggest what is worth asking. */
export const HINTS = [
  "When can I withdraw?",
  "Who can take CS 1550?",
  "Are there student jobs?",
  "Where can I get tutoring?",
  "Does retaking replace the grade?",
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
  sources: "Closest sources",
  no_match: "No match",
}

/** How far Pitt's pages settle a question, as lit windows. Pages that disagree each get their own. */
export const MODE_WINDOWS: Record<Mode, readonly number[]> = {
  answer: [1],
  partial: [0.5],
  conflict: [1, 1],
  sources: [0.25],
  no_match: [0],
}

const SOURCES_ONLY_DEFAULT = "These may not settle your question."

/** Why the reader is seeing passages in place of a written answer. */
const SOURCES_ONLY_NOTES: Record<Reason, string> = {
  unavailable: "Written answers are unavailable right now.",
  limit: "Written answers have reached their limit for now.",
  invalid: "The written answer didn't match these, so it isn't shown.",
  insufficient: SOURCES_ONLY_DEFAULT,
}

export function sourcesOnlyNote(reason: Reason | null): string {
  return reason ? SOURCES_ONLY_NOTES[reason] : SOURCES_ONLY_DEFAULT
}

export const FAILURE_MESSAGES: Record<Failure, string> = {
  offline: "You're offline.",
  timeout: "That took too long.",
  busy: "Too many questions from your network. Wait a minute.",
  rejected: "That question couldn't be read. Try rewording it.",
  server: "The search isn't responding.",
}
