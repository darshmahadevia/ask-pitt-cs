# Ask Pitt CS

[![Checks](https://github.com/darshmahadevia/ask-pitt-cs/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/darshmahadevia/ask-pitt-cs/actions/workflows/check.yml)
[**Try the live app**](https://ask-pitt-cs.vercel.app) · [19-second walkthrough](docs/walkthrough.mp4) · [Retrieval evaluation](evaluation/README.md)

Ask a question about studying computer science at the University of Pittsburgh. Get a short answer, then open any citation to read the exact passage on which it relies. No sign-in or saved chat history.

[![Ask Pitt CS homepage with a question box and five example questions on deep blue that dissolves into white pixels](docs/ask-pitt-cs.png)](https://ask-pitt-cs.vercel.app)

## One question, two rules

> Can my internship count as both my capstone and an upper-level CS elective?

**No.** An approved three-credit academic internship can satisfy the capstone. Pitt excludes internships from the 18 credits of upper-level CS electives.

Both rules appear on the [CS major page](https://www.sci.pitt.edu/academics/undergraduate-degrees/computer-science), under different headings. A link to the top of that page leaves the student to find both. Ask Pitt CS opens **Capstone Course** and **Upper-Level Elective Courses** separately, so the student can keep both passages open while checking the answer.

### Try another question

- When and how do I withdraw from a full-term CS class in Spring 2027?
- I got a C in both CS 0445 and MATH 0480. Do I meet the CS 1501 prerequisites?
- Where can I get free help with CS 0445? Do I need an appointment?

## How it works

The app uses retrieval-augmented generation over a small, reviewed collection of public Pitt documents. The search index runs in memory, so local search needs no database or model key.

| Stage | Implementation |
| --- | --- |
| Ask | [React, TypeScript and UI SDK](src/App.tsx) send one question to [FastAPI](api/ask.py) at `POST /api/ask`. Each request stands alone. |
| Retrieve | [BM25 search](pitt/search.py) recognizes `cs445` and `CS 0445` as the same course, filters calendar events by term and returns up to five passages. |
| Answer | [The answer service](pitt/answer.py) uses Groq’s `openai/gpt-oss-20b` for structured claims with source IDs. `openai/gpt-oss-120b` steps in when the first model is out of quota, unreachable or fails the check below. For prerequisite checks it can quote the full SCI rule directly, preserving alternatives and grade thresholds. It also reads those rules to say whether two courses can share a term. |
| Check | The server rejects unknown citation IDs and checks details such as dates, grades and credit counts against cited text. [The source viewer](src/components/SourceList.tsx) gets excerpts and links from the collection. |

**The five example questions never wait on a model.** Four have [saved answers](data/examples.json), drafted by the model, then edited and checked against the passages they cite. The CS 1501 one quotes SCI’s published rule. Each saved answer stores a fingerprint of its passages. If Pitt’s text changes, the app stops using that answer and a test asks for a new review. Three more questions that models answered badly, including “What grade do I need to pass a class?”, have reviewed answers that also match rewordings.

**When the evidence runs out**, the app can give a partial answer, flag conflicting sources or say it found no match. If both models time out, hit a quota or return an invalid answer, students can still read the retrieved passages in **Sources only** mode.

## Does search find the right passages?

The [benchmark](evaluation/questions.csv) has 10 development questions and 20 held-out questions. Of the held-out questions, 14 have answers in the collection. A question counts as a success only when **every required passage** appears in the top five results. For a withdrawal question, finding the deadline alone misses the required form.

| Search method | Complete retrieval on the first held-out run |
| --- | ---: |
| Plain BM25 | 10 / 14 |
| BM25 with course normalization, curated terms and filtering | **13 / 14** |

The missed question asked for the “credit value” of CS 1550. The lookup recognized “credits” but missed the singular. After that fix, the same set scored 14/14 in a regression run. The original 13/14 is the fair comparison. This small benchmark measures retrieval only. A model can still misinterpret a passage.

A separate list of [43 coverage questions](evaluation/coverage.json), 12 of them asked by a Pitt CS student in their own words, runs as a test. It was written while the collection was growing, so it guards against regressions and is not a score.

[Read the methodology](evaluation/README.md) · [First run](evaluation/first-run.json) · [Regression run](evaluation/retest.json)

## Run locally

Use **Python 3.12** and **Node.js 24**. The checked-in snapshot works without API credentials.

```sh
git clone https://github.com/darshmahadevia/ask-pitt-cs.git
cd ask-pitt-cs
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-dev.txt
python -m uvicorn api.ask:app --reload
```

In a second terminal, run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. It proxies `/api` to FastAPI on port 8000. To enable generated answers, set `GROQ_API_KEY` in the server environment before starting Uvicorn. Keep the key out of the client and Git.

<details>
<summary><strong>Try the API directly</strong></summary>

```sh
curl -sS http://127.0.0.1:8000/api/ask \
  -H 'Content-Type: application/json' \
  -d '{"question":"Can my internship count as both my capstone and an upper-level CS elective?"}' \
  | python -m json.tool
```

Without a key, look for `"mode": "sources"` and the two CS major passages. The [response models](pitt/models.py) define claims, source metadata and fallback reasons.

</details>

<details>
<summary><strong>Run tests and reproduce the evaluation</strong></summary>

Run from the repository root with the Python environment activated.

```sh
ruff check .
ruff format --check .
python -m pytest -q
python -m evaluation.run
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

[GitHub Actions](.github/workflows/check.yml) runs these checks on pushes and pull requests. [Playwright tests](e2e/ask.spec.ts) cover the desktop and mobile interfaces, keyboard navigation, citation focus, reduced motion, enlarged text and axe accessibility checks.

</details>

<details>
<summary><strong>Refresh Pitt documents</strong></summary>

Read the [policy notes](data/policies.md) and [course notes](data/courses.md) first.

```sh
python scripts/check_policies.py
python scripts/refresh_courses.py --dry-run
python scripts/refresh_courses.py
git diff -- data
```

The policy checker flags changed wording for manual review. It never overwrites reviewed passages. Check PDF calendar entries across page boundaries and update verification dates only after checking the originals.

</details>

## Coverage and privacy

The December 25, 2026 snapshot covers **62 undergraduate CS course listings** and **144 passages from 44 policy and support documents** for the Pittsburgh campus: SCI’s student pages, plus the University rules that affect a CS degree, such as grading, academic standing, incompletes, registration, transfer credit and campus jobs. Calendar coverage runs from Fall 2026 to registration for Fall 2027.

Financial aid, scholarships, study abroad and AP score charts are missing because those Pitt sites block automated readers. Questions about how hard a course is, or how courses connect, point to the [Pitt CS Wiki](https://pittcs.wiki/guides/academics/scheduling). It is labeled as student-run and never used as evidence for a Pitt rule.

Course rules come from SCI listings. The importer could not reliably access the catalog, so the app cannot confirm catalog equivalencies or individual eligibility. Check the [live schedule](https://courses.sci.pitt.edu/) for seats and [SCI advising](https://www.sci.pitt.edu/student-resources/academic-advising) for approvals and exceptions.

The app stores no question history. When generating an answer, the server sends the current question and relevant public passages to Groq. **Leave out names, student IDs and private records.**

The public demo serves Vite and FastAPI on one Vercel project with a limit of six questions per minute per IP. For a public deployment, store the model key as a sensitive server variable, enable [Groq Zero Data Retention](https://console.groq.com/docs/your-data) and apply a rate limit to the API route.

---

Ask Pitt CS is an independent student project. The University of Pittsburgh does not operate or endorse it.
