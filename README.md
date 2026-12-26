# Ask Pitt CS

[![Checks](https://github.com/darshmahadevia/ask-pitt-cs/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/darshmahadevia/ask-pitt-cs/actions/workflows/check.yml)

Ask about a Pitt computer science deadline, prerequisite, form or degree rule. Get a short answer and open each citation to read the exact passage from Pitt. This free, unofficial student project requires no sign-in.

[**Try Ask Pitt CS**](https://askpittcs.darshmahadevia.tech) · [Watch the 32-second walkthrough](docs/walkthrough.mp4)

[![Ask Pitt CS home screen with the headline “Pitt CS answers you can check,” a question box and five example questions on deep blue that dissolves into white pixels](docs/ask-pitt-cs.png)](https://askpittcs.darshmahadevia.tech)

## Can my internship count as both my capstone and an upper-level CS elective?

**No.** An approved three-credit academic internship can satisfy your capstone. Internships cannot count toward the 18 credits of upper-level CS electives.

Both rules are on the [CS major page](https://www.sci.pitt.edu/academics/undergraduate-degrees/computer-science). Try **Internship as capstone** in the app and check the supporting passages. You can keep **Capstone Course** and **Upper-Level Elective Courses** open together to compare the wording.

## What you can check

The December 25, 2026 snapshot covers Pittsburgh campus undergraduates. It includes [62 CS course listings](data/courses.md) and [144 passages from 44 Pitt documents](data/policies.md) on topics such as registration, grading, graduation and tutoring. Calendar entries run from Fall 2026 through registration for Fall 2027.

Prerequisites come from the School of Computing and Information (SCI). The app can't compare them with the catalog or confirm your eligibility. Check the [live schedule](https://courses.sci.pitt.edu/) for seats and [SCI advising](https://www.sci.pitt.edu/student-resources/academic-advising) for exceptions. Financial aid, scholarships, study abroad and AP score charts are outside the collection.

**Privacy.** The app doesn't save your questions. Each question stands alone. To generate an answer, the server sends the current question and relevant public excerpts to [Groq](https://console.groq.com/docs/your-data). Leave out names, student IDs and private records.

## How it works

The React 19 and TypeScript interface runs on Vite during development. Vercel hosts the built site and the [FastAPI endpoint](api/ask.py).

1. **Find passages.** [Search](pitt/search.py) ranks the collection in memory with BM25, a keyword method. It matches word endings, fixes small typos, treats `cs445` and `CS 0445` alike and filters calendar events by term. Up to five passages go on, and any scoring far below the best match is left out.
2. **Write the answer.** Every question with matching evidence, including the five examples, follows the same path. The [server](pitt/answer.py) sends the original question, the current Pittsburgh date and complete public passages to Groq. The request must fit a 6,000-byte budget, including instructions and schema. One short prompt asks for at most three sentences, each with its citations. A second model steps in if the first is unavailable or its answer fails validation. Each attempt has a 10-second deadline.
3. **Check the citations.** The server drops sentences without a citation. It rejects the answer if a citation is unknown, or if a date, grade, number or course code isn't in the cited text. These checks cannot prove that a claim follows from its sources. If generation is unavailable or the answer fails validation, the app shows excerpts. For unsupported questions it can point to resources such as the live schedule.

## How often is it right?

On 130 student-style questions, **79 answers were fully right**, 23 were incomplete, 16 were wrong and 12 questions got no written answer.

That test ran `qwen3.5:4b` (4-bit) through Ollama on a 16 GB Apple M4, so it's free to repeat. The live site uses larger models on Groq that haven't had this test.

Simplifying the app improved it. Same model, same questions, before and after replacing hand-written search rules and most answer checks:

| | Before | After |
| --- | ---: | ---: |
| Fully right | 46 | **79** |
| Fully right, with every claim supported by its citation | 33 | **72** |
| Incomplete | 11 | 23 |
| Wrong | 12 | 16 |
| No written answer | 61 | 12 |
| Median time to answer | 10.1 s | 4.6 s |

It now answers far more questions, so the number of wrong answers rose while their share of written answers fell from 18% to 14%. A typical mistake drops a condition or turns a maximum into a promise. Open the source before you rely on an answer.

Two AI graders scored each version separately, and where they disagreed the lower grade counts. No person has checked the grades, and these questions were used during development. [Read the method, every grade and the known failures](evaluation/README.md).

## Run locally

Use Python 3.12 and Node.js 24. Without an API key, search still works and the five examples show source excerpts. For generated answers, set `GROQ_API_KEY` in the server environment before starting Uvicorn.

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

Open the URL Vite prints and try **Internship as capstone**. Look for the capstone and upper-level elective passages. Generated wording can vary.

<details>
<summary>Run tests and repeat the evaluation</summary>

From the repository root with the Python environment active, run the [GitHub Actions checks](.github/workflows/check.yml).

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

To ask all 130 questions on your own computer, install [Ollama](https://ollama.com) and follow the [evaluation steps](evaluation/README.md#reproduce). It took 10 minutes on the M4.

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

The policy checker flags changes for manual review. Compare each flagged passage and PDF calendar entry with the original before updating its text or review date. The course refresh checks the index and individual pages before writing either output. A missing course, lost field or changed requirement blocks a normal refresh. If the change is intentional, check it against the original and rerun with `--reviewed-changes`. This flag does not waive structural errors. The unverified 2026–27 catalog link expires on refresh from August 2027. Review any replacement separately. Review the diff and rerun the tests.

</details>

<details>
<summary>Verify a deployment</summary>

The repository sets response headers in [vercel.json](vercel.json). Playwright exercises those headers on the local build, including the bundled fonts and UI components that use inline styles. Check the deployed homepage with `curl -I` and compare the headers with that file. Confirm that POST responses use `Cache-Control: no-store` and that question bodies stay out of application logs.

The following controls live outside the repository. Local tests cannot confirm their status.

1. In the deployed project’s [Vercel firewall](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting), check for an enabled per-IP rate limit on POST requests to `/api/ask`. Record the environment, request threshold, time window and enforcement action. In a staging environment with matching rules and no provider key, send synthetic questions from one IP up to the threshold and once more. Check for HTTP 429, the matching firewall event and recovery after the window. Confirm ordinary page requests still load.
2. Identify the Groq organization and project used by the server without copying or logging its key. Check [Groq’s data controls](https://console.groq.com/docs/your-data) and verify that zero data retention covers the endpoint and both configured models. Record the scope and verification date. If the settings are unavailable, request confirmation from the account owner before making a retention claim.

</details>

---

Ask Pitt CS is an independent student project. The University of Pittsburgh does not operate or endorse it.
