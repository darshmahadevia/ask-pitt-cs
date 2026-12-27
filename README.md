# Ask Pitt CS

[![Checks](https://github.com/darshmahadevia/ask-pitt-cs/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/darshmahadevia/ask-pitt-cs/actions/workflows/check.yml)

Ask about a University of Pittsburgh computer science deadline, prerequisite, form or degree rule and get a short, cited answer. Every claim links to the Pitt passage it cites, and code checks the details before anything is shown. If no answer passes that check, you see the Pitt passages instead of a guess. It's a free, unofficial student project with no sign-in.

[**Try Ask Pitt CS**](https://askpittcs.darshmahadevia.tech) · [32-second walkthrough](docs/walkthrough.mp4) · [GitHub](https://github.com/darshmahadevia/ask-pitt-cs)

[![Ask Pitt CS home screen showing the headline "Pitt CS answers you can check," a question box, five example pills and a privacy notice over a blue-to-white pixelated gradient](docs/ask-pitt-cs.png)](https://askpittcs.darshmahadevia.tech)

**Stack:** React 19, TypeScript, Vite, FastAPI, `rank-bm25`, Snowball stemmer, Pydantic, Groq (`openai/gpt-oss-20b` and `openai/gpt-oss-120b`), Vercel.

## Example

> **Can my internship count as both my capstone and an upper-level CS elective?** No. An approved three-credit academic internship can satisfy the capstone, but internships can't count toward upper-level electives.

Both rules come from separate sections of the CS major page (`Capstone Course` and `Upper-Level Elective Courses`). Clicking a citation opens its excerpt below.

## How it works

This is retrieval-augmented generation (RAG): find relevant Pitt passages, ask a language model to answer from them alone, then check the citations in code.

```mermaid
flowchart TD
  Browser["Browser"] --> API["FastAPI (/api/ask)"]
  API --> Search["BM25 search (in memory)"]
  Search -->|"no match or live query"| NoMatch["No match + Pitt links"]
  Search -->|"up to 5 passages"| Model1["Model 1 (gpt-oss-20b)"]
  Search -->|"no key or 6,000-byte cap"| Sources["Sources only (excerpts)"]
  Model1 -->|"error, timeout or 429"| Model2["Second model (gpt-oss-120b)"]
  Model1 -->|"draft"| Check1["Citation check"]
  Check1 -->|"rejected"| Model2
  Check1 -->|"no cited claims"| Sources
  Check1 -->|"passed"| Answer["Answer with sources"]
  Model2 -->|"draft"| Check2["Citation check"]
  Model2 -->|"failed"| Sources
  Check2 -->|"passed"| Answer
  Check2 -->|"rejected or empty"| Sources
```

1. **Search.** [search.py](pitt/search.py) ranks 206 stored passages with BM25, a keyword-scoring method. It stems word endings, fixes single-letter typos, treats `445`, `cs445` and `CS 0445` alike and filters by term. Up to five passages go on; live seat or schedule questions return Pitt's schedule link instead.
2. **Write.** [answer.py](pitt/answer.py) sends the question, Pittsburgh's date and the passages to Groq. The model returns up to three claims with source IDs. A second model tries if the first fails, times out (10 seconds each) or is rejected.
3. **Check.** Uncited claims are dropped. Drafts fail if they cite an unknown source or state a date, time, grade, amount, course code or web address absent from the cited text. A claim may name the course or term you asked about. It may repeat another detail of yours only beside Pitt's own detail of that kind, as in "3.249 is below 3.25", but never an email or web address. If neither passes, the app shows the excerpts.

The check compares details, not meaning, and a number without a unit only has to appear somewhere in the cited text. A model can drop a condition, turn a maximum into a promise, misjudge a grade or tie a course you named to the wrong rule without being caught. The live site has said that a C- meets a minimum of C, so read the cited rule before you rely on an answer.

## Engineering decisions

- **BM25 in memory, no vector database.** At 206 passages, search runs inside the API with no embeddings or database to host. It sent every needed passage for 27 of 30 unseen questions.
- **Fewer passages per question.** Policy passages below 45% of the top score are dropped so unrelated text doesn't distract the model (2.9 per unseen question instead of 3.7).
- **Claims before the label.** The schema asks for claims first and the label (`answer`, `partial`, `conflict`) last, so the model doesn't pick "insufficient" before writing.
- **Facts from Pitt text.** Calendar dates and parsed prerequisite rules render from stored Pitt data rather than model wording, and code checks citations the same way for every model.
- **Fewer prompt rules.** Long prompts and topic-specific rules padded or blocked answers in testing, so most were removed.

## Coverage and privacy

The December 25, 2026 snapshot covers Pittsburgh campus undergraduates with 206 passages: [62 CS course listings](data/courses.md) and [144 passages from 44 Pitt documents](data/policies.md) on registration, grading, graduation and tutoring. Calendar entries span Fall 2026 through Fall 2027 registration.

Prerequisites come from SCI listings alone, with no catalog comparison. The model may also treat a course you didn't mention as one you haven't taken, so it can't confirm eligibility; the page notes this under each course rule. Check the [live schedule](https://courses.sci.pitt.edu/) for seats, times and instructors, and [SCI advising](https://www.sci.pitt.edu/student-resources/academic-advising) for approvals and exceptions. Financial aid, scholarships, study abroad, AP score charts, graduate programs and other campuses or majors are outside the collection.

**Privacy.** The app doesn't save questions; each stands alone. The [API endpoint](api/ask.py) sends the question and matching public passages to [Groq](https://console.groq.com/docs/your-data). Leave out names, student IDs and private records.

## Evaluation

On 130 student-style questions before and after simplifying search, prompt and citation check, fully right answers rose from **46 to 79**, incomplete ones from 11 to 23 and wrong ones from 12 to 16. Questions without a written answer fell from 61 to 12.

Read these numbers with care. They use a small local model (`qwen3.5:4b`), so they compare two versions of the code and don't measure the live site's Groq models. AI models wrote the questions and graded the answers, no person has checked the grades, and the questions were used during development. Search and the citation check have been fixed since and haven't been graded again. [Method, grades and known failures](evaluation/README.md).

## Run locally

Use Python 3.12 and Node.js 24 (`package.json` allows `>=22.12`). Without `GROQ_API_KEY`, search still returns excerpts. Export it before starting Uvicorn for written answers.

```sh
git clone https://github.com/darshmahadevia/ask-pitt-cs.git
cd ask-pitt-cs
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-dev.txt
python -m uvicorn api.ask:app --reload
```

In a second terminal:

```sh
npm ci
npm run dev
```

Open the URL Vite prints and try **Internship as capstone**. Wording can vary.

## Run the checks

With the Python environment active, run the [GitHub Actions checks](.github/workflows/check.yml):

```sh
ruff check .
ruff format --check .
python -m pytest -q
python -m evaluation.run
python -m evaluation.coverage
npm test
npm run build
npx playwright install --with-deps chromium
npm run test:e2e
```

<details>
<summary>Repeat the evaluation</summary>

Install [Ollama](https://ollama.com) and follow [evaluation/README.md#reproduce](evaluation/README.md#reproduce) (10 minutes on a 16 GB M4):

```sh
ollama pull qwen3.5:4b-q4_K_M
python -m evaluation.graded_run qwen3.5:4b-q4_K_M graded-questions.json mine
python -m evaluation.graded_run qwen3.5:4b-q4_K_M new-questions.json mine
```
</details>

<details>
<summary>Refresh Pitt documents</summary>

Read [data/policies.md](data/policies.md) and [data/courses.md](data/courses.md) first, then run:

```sh
python scripts/check_policies.py
python scripts/refresh_courses.py --dry-run
python scripts/refresh_courses.py
git diff -- data
```

`check_policies.py` flags changed text and lists PDF and catalog sources for manual review; compare each item before editing `policies.json`. `refresh_courses.py` stops on missing courses, lost fields or changed requirements and credits; rerun with `--reviewed-changes` after checking intentional changes (structural errors stay blocked). The unverified 2026-27 catalog link on `cs-1501` expires on refresh starting August 2027. Rerun the checks afterward.
</details>

<details>
<summary>Verify a deployment</summary>

Playwright tests the local preview build with [vercel.json](vercel.json) headers (CSP and bundled fonts). Live, run `curl -I` on the homepage to match `vercel.json`, and confirm `POST /api/ask` sends `Cache-Control: no-store` without logging question bodies. Outside the repository:
1. **Rate limit.** In the [Vercel firewall](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting), confirm a per-IP limit on `POST /api/ask` (record environment, threshold, window, action). In staging with no key, send threshold plus one synthetic requests from one IP and verify HTTP 429, firewall event, recovery and normal page loads.
2. **Groq retention.** Identify the Groq org and project without logging the key. Check [Groq data controls](https://console.groq.com/docs/your-data) for whether zero data retention covers the endpoint and both models (`openai/gpt-oss-20b`, `openai/gpt-oss-120b`); record scope and date. Confirm with the owner before claiming retention is disabled.
</details>

---

Ask Pitt CS is an independent student project. The University of Pittsburgh does not operate or endorse it.
