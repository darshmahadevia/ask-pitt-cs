# Local evaluation of Ask Pitt CS

Run on December 26, 2026 with `qwen3.5:4b-q4_K_M` through Ollama on a 16 GB Apple M4. The app returned a fully correct response on **40 of 130** questions. Among 67 written replies, **32** were both fully correct and supported by their citations. These questions were used during retrieval tuning, so the scores describe this regression set.

## What a student received

| Set | Questions | Correct | Incomplete | Wrong | No answer |
| --- | ---: | ---: | ---: | ---: | ---: |
| All questions | 130 | 40 | 11 | 18 | 61 |
| Original 100 | 100 | 26 | 10 | 15 | 49 |
| Additional 30 | 30 | 14 | 1 | 3 | 12 |
| Answerable | 110 | 35 | 9 | 17 | 49 |
| Need clarification | 7 | 1 | 2 | 0 | 4 |
| Outside the collection | 13 | 4 | 0 | 1 | 8 |
| Written replies only | 67 | 38 | 11 | 18 | 0 |

A correct response covers all required points without a material false claim. Incomplete responses omit required details. Any material false assertion or prohibited conclusion makes the answer wrong. Sources alone count as no answer. A no-match notice or link can be correct when the key calls for it. A correct answer can still have inadequate citations.

## Validation

44 drafts failed validation and the app displayed excerpts. Of these drafts, 13 were graded factually correct with supported citations, 5 were correct with inadequate citations, 21 were wrong, and 5 were incomplete. The grades evaluate content and cited policy support. A draft may still violate the response format, label compatible pages as conflicting, or lack citations on nonfactual text. The validator records only the first error. The model returned insufficient evidence on another 17 questions.

| First validation failure | Drafts |
| --- | ---: |
| Unsupported detail | 18 |
| Invalid claim | 13 |
| Personal eligibility cannot be verified | 5 |
| Conflict requires two different pages | 5 |
| Unsupported deadline without term | 3 |

## Method

- Used the app’s search, prompt, response schema, 6,000-byte evidence budget and validation from the current checkout. All 130 original questions ran in two seeded shuffles. 128 reached Ollama, and 2 had no search hits. No Groq requests. The local runner used one attempt per question with no second model, a 300-second timeout, seed 1, temperature 0, reasoning disabled and a 500-token completion cap. This measures the local model only.
- Elapsed time was 20.3 minutes. Among requests sent to Ollama, median latency was 10.1 seconds and the 95th percentile was 13.4 seconds. 66 exceeded the app's configured 10-second per-model deadline. These timings include validation and initial model loading.
- Opus 5.6 and Gemini Helium independently graded all 130 items in fresh contexts. Two Codex graders each completed 94 before interruption. All used the provided must-say and must-not-say criteria and the cited and expected text from the local Pitt snapshot. Graders did not see the model identity, previous grades, or which written drafts were blocked. Grades address the written claims and any no-match links. The website interface was not independently graded. Opus and Helium agreed on 114/130 content ratings and 109/130 citation ratings before adjudication. Final ratings use majority votes with judgment calls for ties and disputed policy details. No human or university review.
- [Run metadata](run.json) records settings and source file hashes. [Responses](responses.json) contains user-visible claims, source IDs, timings and rejected drafts. [Grades](grades.json) contains the final verdicts and reasons, all available candidate ratings. For blocked replies, the candidate ratings refer to the rejected draft. The top-level grade reflects the sources-only fallback.
