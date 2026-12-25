# Ask Pitt CS

[Try the live demo](https://ask-pitt-cs.vercel.app) · [Watch the 13-second walkthrough](docs/walkthrough.mp4) · [Read the evaluation](evaluation/README.md)

An unofficial question box for University of Pittsburgh CS undergraduates. Ask about prerequisites, major requirements, deadlines, forms, advising or tutoring. Select a citation to read the passage and open the official source.

For example, an approved three-credit academic internship can satisfy the capstone, but cannot count toward the upper-level electives. Those conditions live under [two different headings on the same Pitt page](https://www.sci.pitt.edu/academics/undergraduate-degrees/computer-science). The app retrieves and cites each one separately.

The December 25, 2026 snapshot includes **62 undergraduate CS listings** and **55 passages from 17 policy and support documents**. On the first held-out run, enhanced retrieval found every required passage in the top five for 13 of 14 answerable questions. Plain BM25 found them for 10 of 14. These are retrieval results, separate from answer quality.

## Run locally

Use Python 3.12 and Node 24. In the repository root, start the API.

```sh
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-dev.txt
python -m uvicorn api.ask:app --reload
```

Start the web app in a second terminal.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The checked-in snapshot works offline once dependencies are installed. With no model key, a question returns original passages and links. For AI responses, set `GROQ_API_KEY` in the API process environment before starting Uvicorn. Keep it out of the client and Git. For public use, enable [Zero Data Retention](https://console.groq.com/docs/your-data) in the Groq organization.

## How an answer is built

1. The React page sends one question of up to 500 characters to `POST /api/ask`. The app stores no chat history. A question may contain personal information, so leave out student IDs, names and private records.
2. FastAPI searches a packaged set of public Pitt passages with BM25. It recognizes equivalent course codes such as `cs445` and `CS 0445`. It retrieves up to five passages. Live seat requests go directly to the official schedule link.
3. For eligibility questions with a published prerequisite clause, the configured service quotes the clause directly and leaves personal decisions to advising. For general tutoring guidance, it removes personal course details. Otherwise, when configured, the server sends the question and matching passages to Groq's `openai/gpt-oss-20b` for a structured response. It validates citation IDs and checks factual details such as dates against the cited text. Links always come from the collection.
4. A timeout, quota limit or failed claim check returns passages. Weak matches can return no answer. A citation establishes where to check a claim. A model can still misinterpret it, so confirm consequential decisions with [SCI advising](https://www.sci.pitt.edu/student-resources/academic-advising).

## Update the snapshot

Read the [policy notes](data/policies.md) and [course notes](data/courses.md). Review changes before committing. Course pages are SCI listings. Pitt's catalog did not reliably return content to the importer, so the app cannot confirm catalog equivalencies. Sections, seat counts and personal approvals are outside coverage.

```sh
python scripts/check_policies.py
python scripts/refresh_courses.py --dry-run
python scripts/refresh_courses.py
git diff -- data
```

The catalog comparison is unavailable. The calendar covers selected Fall 2026 and Spring 2027 dates. The search excludes one Registrar FAQ passage pending sign-off.

The policy check flags changed wording and documents requiring manual review. It never replaces a reviewed excerpt. Check PDF calendar rows visually across page boundaries. Refresh source dates only after verification.

## Verify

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

## Deployment

Use a personal Vercel Hobby project with the Vite preset. The static client and Python function share an origin. Add the Groq key as a sensitive production variable and apply a per-IP firewall rule to the question endpoint. The demo uses six requests per minute per IP. Hosting and model quotas are shared, so availability varies.

Inspired by [Northbridge Guide](https://github.com/Het-Jethva/genai-proj). This project uses its own implementation and public Pitt materials. The University of Pittsburgh does not operate or endorse it.
