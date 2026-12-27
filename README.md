# Ask Pitt CS

[![Checks](https://github.com/darshmahadevia/ask-pitt-cs/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/darshmahadevia/ask-pitt-cs/actions/workflows/check.yml)

Ask about a University of Pittsburgh computer science deadline, prerequisite, form or degree rule and get a short answer. Every claim links to the Pitt passage it cites, so you can check the wording yourself. It's a free, unofficial student project with no sign-in.

[**Try Ask Pitt CS**](https://askpittcs.darshmahadevia.tech) · [Watch the 32-second walkthrough](docs/walkthrough.mp4)

**Stack:** React 19, TypeScript, Vite, FastAPI, `rank-bm25`, Snowball stemmer, Pydantic, Groq (`openai/gpt-oss-20b` and `openai/gpt-oss-120b`), Vercel.

[![Ask Pitt CS home screen showing the headline "Pitt CS answers you can check," a question box, five example pills and a privacy notice over a blue-to-white pixelated gradient](docs/ask-pitt-cs.png)](https://askpittcs.darshmahadevia.tech)

## How it works

The app finds the Pitt passages that fit the question, asks a language model to answer from them alone, then checks the citations in code before showing anything. This is retrieval-augmented generation (RAG).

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

1. **Search.** [search.py](pitt/search.py) ranks 206 stored passages with BM25, a keyword-scoring method. It matches word endings, fixes small typos, treats `cs445` and `CS 0445` alike and filters by term. Up to five passages go on. Questions about open seats or class times get a link to Pitt's live schedule instead.
2. **Write.** [answer.py](pitt/answer.py) sends the question, the date in Pittsburgh and the passages to Groq. The model returns at most three claims, each listing its sources. If the first model fails or its answer is rejected, a second one tries. Each gets 10 seconds.
3. **Check.** Claims without a citation are dropped. The answer is rejected if it cites an unknown source or states a date, grade, number or course code that isn't in the cited text. The one exception is a detail repeated from the student's own question beside a matching detail from the source. If no answer passes, the app shows the passages themselves.

The check compares details, not meaning. A model can still drop a condition or turn a maximum into a promise, and the check won't notice.

## Engineering decisions

- **BM25 in memory, not a vector database.** With 206 passages, search runs inside the API with no database or embeddings to host. It sent every needed passage for 27 of 30 unseen questions.
- **Fewer passages per question.** Policy passages scoring under 45% of the best match are left out, because unrelated text distracts the model. On those 30 questions, the new search sends 2.9 passages each instead of 3.7 and finds just as many pages.
- **Claims before the label.** The model used to choose "insufficient" before writing anything. The response format now asks for the claims first and the label after.
- **Citations checked in code.** Rules catch invented dates and numbers the same way every time, whichever model wrote the answer.
- **Fewer hand-written rules.** Testing showed that long prompts and topic-specific rules led to padded and blocked answers, so most of them are gone.

## What it covers

The December 25, 2026 snapshot covers Pittsburgh campus undergraduates with 206 passages in all: [62 CS course listings](data/courses.md) and [144 passages from 44 Pitt documents](data/policies.md) covering registration, grading, graduation and tutoring. Calendar entries run from Fall 2026 through registration for Fall 2027.

Prerequisites come from the School of Computing and Information (SCI); the app cannot compare them with the university catalog or confirm your eligibility. Check the [live schedule](https://courses.sci.pitt.edu/) for open seats, times and instructors, and [SCI advising](https://www.sci.pitt.edu/student-resources/academic-advising) for approvals and exceptions. Financial aid, scholarships, study abroad rules, AP score charts, graduate programs and other campuses or majors are outside the collection.

**Privacy.** The app does not save questions; each question stands alone. To generate an answer, the [API endpoint](api/ask.py) sends the current question and matching public passages to [Groq](https://console.groq.com/docs/your-data). Leave out names, student IDs and private records.

## Evaluation

I tested the app on 130 student-style questions before and after simplifying its search, prompt and citation check. Fully right answers rose from **46 to 79**, incomplete ones from 11 to 23 and wrong ones from 12 to 16. Questions left without a written answer fell from 61 to 12.

Read those numbers with care. They come from a small model running locally (`qwen3.5:4b`), so they compare two versions of the code and don't measure the live site, which runs larger models on Groq. AI models wrote the questions and graded the answers, no person has checked the grades, and I used the questions during development. [Read the method, every grade and the known failures](evaluation/README.md).

## Run locally

Use Python 3.12 and Node.js 24 (`package.json` allows Node `>=22.12`). Without `GROQ_API_KEY`, search still works and questions return source excerpts. For generated answers, export `GROQ_API_KEY` before starting Uvicorn.

```sh
git clone https://github.com/darshmahadevia/ask-pitt-cs.git
cd ask-pitt-cs
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-dev.txt
python -m uvicorn api.ask:app --reload
```

In a second terminal from the repository root:

```sh
npm ci
npm run dev
```

Open the URL Vite prints and try **Internship as capstone** to compare **Capstone Course** and **Upper-Level Elective Courses**. Generated wording can vary.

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

Install [Ollama](https://ollama.com) and follow [evaluation/README.md#reproduce](evaluation/README.md#reproduce) (10 minutes on the 16 GB M4):

```sh
ollama pull qwen3.5:4b-q4_K_M
python -m evaluation.graded_run qwen3.5:4b-q4_K_M graded-questions.json mine
python -m evaluation.graded_run qwen3.5:4b-q4_K_M new-questions.json mine
```

</details>

<details>
<summary>Refresh Pitt documents</summary>

Read [data/policies.md](data/policies.md) and [data/courses.md](data/courses.md) first, then run with the Python environment active:

```sh
python scripts/check_policies.py
python scripts/refresh_courses.py --dry-run
python scripts/refresh_courses.py
git diff -- data
```

`check_policies.py` flags changed text and lists PDF and catalog sources for manual review; compare each flagged item against the original before editing `policies.json`. `refresh_courses.py` blocks output on missing courses, lost fields or changed requirements; after verifying intentional changes, rerun with `--reviewed-changes` (which does not waive structural errors). The unverified 2026–27 catalog link on `cs-1501` expires on refresh starting August 2027. Review the diff and rerun the checks.

</details>

<details>
<summary>Verify a deployment</summary>

Playwright checks the headers in [vercel.json](vercel.json) on the local preview build, including bundled fonts and inline styles. On the live deployment, run `curl -I` on the homepage to compare headers against `vercel.json`, and confirm `POST /api/ask` returns `Cache-Control: no-store` with question bodies omitted from logs.

These controls live outside the repository:

1. **Rate limit.** In the [Vercel firewall](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting), verify a per-IP rate limit is active on `POST /api/ask`; record the environment, request threshold, time window and enforcement action. In staging with matching rules and no provider key, send synthetic requests from one IP up to the threshold plus one and verify HTTP 429, the matching firewall event, recovery after the window and unaffected page loads.
2. **Groq retention.** Identify the server's Groq organization and project without copying or logging the key. Check [Groq data controls](https://console.groq.com/docs/your-data) to verify whether zero data retention covers the endpoint and both configured models (`openai/gpt-oss-20b` and `openai/gpt-oss-120b`), and record the scope and verification date. If settings are unavailable, get confirmation from the account owner before claiming retention is disabled.

</details>

---

Ask Pitt CS is an independent student project. The University of Pittsburgh does not operate or endorse it.
