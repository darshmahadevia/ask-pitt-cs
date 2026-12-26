# Ask Pitt CS

[![Checks](https://github.com/darshmahadevia/ask-pitt-cs/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/darshmahadevia/ask-pitt-cs/actions/workflows/check.yml)

Ask about a Pitt computer science deadline, prerequisite, form or degree rule. Get a short answer and open each citation to read the exact passage from Pitt. This free, unofficial student project requires no sign-in.

[**Try Ask Pitt CS**](https://askpittcs.darshmahadevia.tech) · [Watch the 32-second walkthrough](docs/walkthrough.mp4)

[![Ask Pitt CS home screen with the headline “Pitt CS answers you can check,” a question box and five example questions on deep blue that dissolves into white pixels](docs/ask-pitt-cs.png)](https://askpittcs.darshmahadevia.tech)

## Can my internship count as both my capstone and an upper-level CS elective?

**No.** An approved three-credit academic internship can satisfy your capstone. Internships cannot count toward the 18 credits of upper-level CS electives.

Both rules are on the [CS major page](https://www.sci.pitt.edu/academics/undergraduate-degrees/computer-science). Choose **Internship as capstone** in the app and open both citations. You can keep **Capstone Course** and **Upper-Level Elective Courses** open together to compare the wording.

## What you can check

The December 25, 2026 snapshot covers Pittsburgh campus undergraduates. It includes [62 CS course listings](data/courses.md) and [144 passages from 44 Pitt documents](data/policies.md) on topics such as registration, grading, graduation and tutoring. Calendar entries run from Fall 2026 through registration for Fall 2027.

Prerequisites come from the School of Computing and Information (SCI). The app can't compare them with the catalog or confirm your eligibility. Check the [live schedule](https://courses.sci.pitt.edu/) for seats and [SCI advising](https://www.sci.pitt.edu/student-resources/academic-advising) for exceptions. Financial aid, scholarships, study abroad and AP score charts are outside the collection.

**Privacy.** The app doesn't save your questions. Each question stands alone. To generate an answer, the server sends the current question and relevant public excerpts to [Groq](https://console.groq.com/docs/your-data). Leave out names, student IDs and private records.

## How it works

The React 19 and TypeScript interface runs on Vite during development. Vercel hosts the built site and the [FastAPI endpoint](api/ask.py).

1. **Find passages.** [Search](pitt/search.py) uses BM25, a keyword ranking method, to search the collection in memory. It treats `cs445` and `CS 0445` alike, filters calendar events by term and returns up to five passages.
2. **Write the answer.** Four examples use [reviewed answers](data/examples.json) while their source text stays unchanged. The fifth quotes the CS 1501 prerequisite rule. For other questions, the server asks a language model on Groq to draft an answer with citations. A second model steps in if the first is unavailable or its answer fails the check below.
3. **Check the citations.** The [server](pitt/answer.py) rejects unknown sources and checks details such as dates and credit counts against the cited text. If neither model returns a valid answer, you can still read the passages. If search finds nothing, the app says so.

## How often did search find every passage?

On the [first run](evaluation/first-run.json), Ask Pitt CS found all required passages in the top five for **13 of 14** answerable questions set aside before tuning. Plain BM25 found them for **10 of 14**. A withdrawal question needed both the calendar deadline and the form to count.

Search missed “credit value” for CS 1550 because it recognized only “credits.” After the fix, the [retest](evaluation/retest.json) scored 14/14 on the same questions.

This small test measures search alone. A model once said a C was required to pass a class. The citation check passed because the grade appeared in the source.

I then graded full answers. On 100 student-style questions, the live version got 56 fully right. Most misses came from search not finding a page or the citation check blocking a right answer. After fixing both, search found every needed page for **85%** of answerable held-back questions, up from **70%**. With one small local model answering for both versions, fully correct answers rose from **29 to 48** of 100, and from 11 to 16 of 30 held-back questions. AI models wrote the questions and graded the answers. [Read the evaluation and known failures](evaluation/README.md).

## Run locally

Use Python 3.12 and Node.js 24. Search and all five examples work without an API key. For generated answers, set `GROQ_API_KEY` in the server environment before starting Uvicorn.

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

Open the URL Vite prints and try **Internship as capstone**. You should see the answer above with both citations.

<details>
<summary>Run tests and repeat the search evaluation</summary>

From the repository root with the Python environment active, run the [GitHub Actions checks](.github/workflows/check.yml).

```sh
ruff check .
ruff format --check .
python -m pytest -q
python -m evaluation.run
npm test
npm run build
npx playwright install --with-deps chromium
npm run test:e2e
```

</details>

<details>
<summary>Refresh Pitt documents</summary>

Read the [policy notes](data/policies.md) and [course notes](data/courses.md) first. Run from the repository root with the Python environment active.

```sh
python scripts/check_policies.py
python scripts/refresh_courses.py --dry-run
python scripts/refresh_courses.py
git diff -- data
```

The policy checker flags changes for manual review. Compare each flagged passage and PDF calendar entry with the original before updating its text or review date. The course refresh rewrites the course files after the dry run. Review the changes and rerun the tests.

</details>

---

Ask Pitt CS is an independent student project. The University of Pittsburgh does not operate or endorse it.
