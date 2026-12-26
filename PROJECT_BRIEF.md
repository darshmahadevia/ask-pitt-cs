# Ask Pitt CS

*Working title · Unofficial student project · University of Pittsburgh, Pittsburgh campus · CS undergraduates*

Ask one question about Pitt CS or SCI and get a short answer with clickable evidence from public university documents. A student should be able to check a deadline, exception or requirement without searching a PDF or guessing which office owns the policy.

## What a student sees

One question box, five example questions and a short description of coverage. Answer directly, then give relevant conditions and a next step. Each factual claim links to its supporting passage. Show the document title, heading or page, applicable term, date checked and official link. Link to Pitt for forms and course sections.

Each question stands alone. When a missing detail would change the answer, name it and let the student edit the question. Explain published prerequisites and degree fit. Leave personal approvals and exceptions to Pitt. No accounts, saved history, transcripts, degree audits, course planning or enrollment actions.

## Five demo questions

Run all five through the same API as typed questions. They must be answered even when the model is unavailable.

| Student question | Evidence the answer needs |
| --- | --- |
| Can my internship count as both my capstone and an upper-level CS elective? | Cite the internship conditions and elective exclusion separately on the [CS major page](https://www.sci.pitt.edu/academics/undergraduate-degrees/computer-science). |
| When and how do I withdraw from a full-term CS class in Spring 2027? | Combine March 19 from [calendar pages 5–6](https://www.registrar.pitt.edu/sites/default/files/assets/PDF/Academic%20Calendar%202026-2027_Apple.pdf#page=5) with 5 p.m. Eastern and the SCI form from [Undergraduate Forms](https://www.sci.pitt.edu/student-resources/undergraduate-forms). Distinguish [late appeals](https://www.sci.pitt.edu/student-resources/student-appeals) when relevant. |
| I got a C in both CS 0445 and MATH 0480. Do I meet the CS 1501 prerequisites? | Compare the [2026–27 catalog](https://catalog.upp.pitt.edu/preview_course_nopop.php?catoid=241&coid=1382246) with the [SCI listing](https://courses.sci.pitt.edu/courses/view/CS-1501). A catalog search result included MATH 0480 and SCI omitted it. Verify both passages before presenting a conflict. If only SCI is available, state that limit. Link to [advising](https://www.sci.pitt.edu/student-resources/academic-advising) for confirmation. |
| Where can I get free help with CS 0445? Do I need an appointment? | Explain how to book [CS peer tutoring](https://www.sci.pitt.edu/student-resources/student-success) through Navigate360. Say which details remain unclear. That page alone does not establish cost, CS 0445 coverage or whether walk-ins are allowed. |
| Does a withdrawal in Fall 2026 count as a course attempt? | Answer yes for Fall 2026, citing the [repeat policy](https://www.provost.pitt.edu/course-repeat) effective Fall 2025 and the SCI withdrawal notice. Distinguish withdrawing from dropping a course. |

**Example answer**

> No. An approved three-credit academic internship can satisfy your CS capstone [1]. Internships cannot count toward your upper-level CS electives [2].

Citation [1] opens **Capstone Course** and [2] opens **Upper-Level Elective Courses**. Each reveals its own excerpt from the same page.

## Interface and motion

Use React 19 and TypeScript with [UI SDK](https://ui-sdk.dev/docs/react/components/accordion). Pin matching versions of `@ui-sdk/react` and `@ui-sdk/core` at setup. Both were `0.1.0-beta.26` at review. Use [AI for UI](https://aiforui.dev/) (`aiforui`) to review hierarchy, spacing and touch targets once the skill files are available.

- **Asking.** The question box starts in the middle of the first screen, on plain Pitt blue that dissolves into the white page in small pixels, with examples and a faint one-line privacy notice underneath. A question mark in the corner opens a panel of what can and can’t be asked, with the full privacy notice. An example is asked as soon as it is chosen. The page then becomes a thread: the box moves to the foot of the page, each question sits above its answer, and earlier answers stay until the student starts a new chat or leaves. Say under the box that each question is answered on its own. Announce loading and completion to screen readers, and let a failed question be tried again in place.
- **Reading an answer.** Every answer keeps one order: the direct answer in bold, any date or course rule it turns on, one point per line, what is still uncertain, up to two forms or links, then the sources. Read dates and course rules from the cited Pitt text, never from the model’s wording. Show a rule word for word when its logic can’t be read with certainty.
- **Checking a claim.** Each citation opens its source below the answer and focuses the heading button. Label it descriptively, for example “Source 2, Upper-Level Elective Courses”. Use a controlled UI SDK accordion with `multiple` enabled. Clicking a citation again keeps its source open. Students can compare two excerpts at once.
- **Motion.** One thing moves at a time. The site opens on Pitt’s name alone, which settles into the headline as the rest arrives. When the first question is asked, the question box glides to the foot of the page while the blue first screen fades to white. Once the box has landed, the question fades in, then the answer. The header is laid out the same on both screens, so it never moves. Later questions scroll the thread up. Citations scroll to their source while it opens. UI SDK owns keyboard controls and panel state. Animate its measured panel height using the SDK’s starting and ending styles. At the foot of the first screen, small pixels dissolve the blue into the white page along a slow swell. Nothing moves behind words, and it stops when scrolled out of sight. With reduced motion, only fades remain and the pixels hold still. Avoid a second toggle handler or animation library.

## Build plan

One repository, one React page, one Python FastAPI endpoint and a small search index packaged with the API.

1. **Prove one answer end to end.** Retrieve both internship passages, generate the answer and open each citation. Repeat without a model key. Freeze the evaluation questions before tuning search.
2. **Collect public documents offline.** A Python command refreshes a reviewed list of SCI undergraduate policies, deadlines, forms, advising, support pages and [course listings](https://courses.sci.pitt.edu/courses). Keep headings and complete prerequisite clauses. Exclude changing section times, rooms and instructors. Review changes and flag empty or failed downloads before publishing.
3. **Search the collection.** Start with BM25 keyword ranking. Normalize course codes such as “cs445” and “CS 0445”. Respect the requested term and school. For prerequisite questions, retrieve the relevant SCI and catalog passages together whenever both exist. Include related sections for multipart questions. Tune a minimum relevance threshold on answerable and unsupported examples. Below it, skip generation and show a no-match message. Try semantic search only if paraphrases still fail and the improvement justifies the cost.
4. **Generate a short answer.** Send only the question and retrieved passages to Groq. Use [strict structured output](https://console.groq.com/docs/structured-outputs) with `openai/gpt-oss-20b` for claims and their source IDs. Answer supported parts only. For conflicting rules, show both passages with separate attributions and say what to confirm with advising.
5. **Check citations before display.** Reject missing or unfamiliar IDs. Attach excerpts and links from the index. Check that dates, times, course codes, grades and credit counts appear in the cited evidence after normalizing equivalent formats. On failure, show sources only. These checks catch invented details but can miss a real date applied to the wrong event. Review claim accuracy separately in evaluation.
6. **Test and publish.** Check the five examples on mobile, desktop and keyboard, including reduced motion and provider failure. Publish the no-login demo, source list, refresh instructions, measured results, known failures and a short recorded walkthrough.

## How to handle Pitt documents

- **Prose.** Preserve wording apart from whitespace. Store the title, URL, heading or page range, effective date or year when known, and date checked. Use the 2026–27 catalog for that cohort. Label undated SCI pages “Undated, checked on [date]”.
- **Catalog.** Direct requests returned empty responses. Limit manual verification to the [CS program](https://catalog.upp.pitt.edu/preview_program.php?catoid=241&poid=79354&returnto=27419) and CS 1501. Capture the original passage and link before indexing. Label other prerequisite answers “SCI listing only. Catalog comparison unavailable.” Never infer agreement from a missing source.
- **Calendar.** The March 19 event spans two PDF pages. Record the event, start, end, campus and pages together. Check the fields against the PDF by hand and display a labeled calendar row with its link. Reserve quotation marks for verbatim text.

## Free deployment and privacy

Serve the React build alongside [FastAPI](https://vercel.com/docs/frameworks/backend/fastapi) on [Vercel Hobby](https://vercel.com/docs/plans/hobby). Keep the model key server-side. Recheck [Groq free limits](https://console.groq.com/docs/rate-limits) at launch. At review, each model allowed 10 requests and 8,000 tokens per minute, with 100 requests and 200,000 tokens per day shared across the organization. Falling back from `openai/gpt-oss-20b` to `openai/gpt-oss-120b` doubles the daily allowance at no cost. OpenRouter’s free models allow 50 requests per day, so switching would halve it.

Answer the example questions from reviewed, saved text so the demo never depends on quota. For the rest, make one attempt per model, a 2,000-token input budget including evidence and instructions, a 500-token completion cap and a short timeout. Preserve complete passages. If essential evidence cannot fit, show excerpts. Apply one [Vercel per-IP rate limit](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting) to the question endpoint and pace evaluations away from demos. A provider timeout, quota error or invalid answer triggers **Sources only**. If hosting itself is unavailable, the repository walkthrough remains accessible.

Use POST. Exclude question text from app logs and analytics. Enable and verify [Groq Zero Data Retention](https://console.groq.com/docs/your-data) before public launch. Display the short notice near the input, and the full one in the question mark panel.

> Questions go to [Groq](https://console.groq.com/docs/your-data) and aren't saved here. Leave out personal details.

> Ask Pitt CS doesn't save your questions. To write an answer, it sends your question and matching public Pitt text to [Groq](https://console.groq.com/docs/your-data), an AI service. Leave out names, student IDs and private records.

## What to measure

Prepare 30 questions with expected facts, required passages and acceptable uncertainty. Use 10 for tuning, including the five examples and unsupported requests such as “Are three seats open in CS 1501 right now?” Link to [Pitt sections](https://courses.sci.pitt.edu/) without inventing live availability.

Freeze 20 questions before tuning. Include 14 answerable questions, 3 ambiguous or conflicting cases and 3 unanswerable questions. Include paraphrases and questions that need several sources. Use the same document snapshot for both runs.

- **Complete retrieval.** Compare plain BM25 against BM25 with course-code normalization and paired sources. Count how often the top five results include every required passage.
- **Answer quality.** Manually check completeness, factual support and citation destinations. Count correct handling of conflicts and refusals separately. Include a test where a wrong deadline cites a real passage.
- **Demo experience.** Record typical latency, slow requests and fallback frequency. Publish first-run counts with denominators, snapshot date and examples of failures. Report fixes and retests separately. Use only measured results on the résumé.

Release when all five examples behave as specified, citations open the correct evidence, missing information is clear and the app still returns useful excerpts without a model. Fix and retest any wrong deadline or fabricated citation before launch.
