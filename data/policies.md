# Policy passages

`policies.json` holds 55 reviewed passages from 17 public Pitt documents. Snapshot checked **2026-12-25**. Course prerequisites are not here; see `courses.md`.

## Record format

Each record has `id`, `title`, `section`, `text`, `url`, `checked`, `period`, `links` and `keywords`.

- **text** is verbatim apart from whitespace. List items are separated by newlines. ` … ` marks omitted text between two verbatim fragments. Each fragment appears in the source in the order shown. Markdown link syntax is removed and only the link label is kept.
- **section** gives the page's heading path, with `›` between levels. Dates printed on the page, such as "Updated December 2025", go here. They are not part of `text`.
- **period** is the term a passage applies to: `Fall 2026`, `Spring 2027`, `Effective Fall 2025`, `Fall 2025 onward`, `Effective Spring 2018 term` or the FAQ's `Fall 2026` edition. It is `null` for undated SCI pages, which the UI should label "Undated, checked on 2026-12-25".
- **links** contains only URLs that appear on the source page or that the source page links to. Every URL returned HTTP 200 on 2026-12-25 except `catalog.upp.pitt.edu`, which returns an AWS WAF challenge (HTTP 202) to scripts. The catalog URLs were copied exactly from the SCI pages that link to them.
- **keywords** are search synonyms and both forms of course codes (`cs 1900`, `cs1900`). They are not evidence.

## Calendar rows

The eight `calendar-*` records come from the [2026–2027 Academic Calendar PDF](https://www.registrar.pitt.edu/sites/default/files/assets/PDF/Academic%20Calendar%202026-2027_Apple.pdf). That is the 25Live print export dated 6/1/26, eight pages, PDF ModDate 2026-06-01. Each line is a labeled row:

```
Event: <verbatim event title> | Begins: <date weekday> | Ends: <date weekday> | Campus: <campus>
```

The PDF wraps titles and campus labels across lines. The row format puts them back together, so this text is structured, not a quotation. Display it as a labeled row and keep quotation marks for verbatim text. `section` records the PDF page or pages. `url` ends in `#page=N` for the first page.

All fields were checked by hand against `pdftotext -layout` output for each page:

| Record | Event | Date | PDF page |
| --- | --- | --- | --- |
| calendar-fall-2026-classes-begin-add-drop | Enrollment ends, classes begin, add/drop ends | 8/24, 8/24, 9/4/2026 | 2 |
| calendar-fall-2026-extended-drop | Extended drop begins and ends (undergraduates only) | 9/5–9/11/2026 | 2 |
| calendar-fall-2026-monitored-withdrawal | Monitored withdrawal forms due to Dean's Office | 10/23/2026 | 3 |
| calendar-fall-2026-end-of-term | Last day of classes, finals, term ends | 12/4, 12/7–12/11, 12/12/2026 | 4 |
| calendar-spring-2027-classes-begin-add-drop | Enrollment ends, classes begin, add/drop ends | 1/11, 1/11, 1/22/2027 | 5 |
| calendar-spring-2027-extended-drop | Extended drop begins and ends (undergraduates only) | 1/23–1/29/2027 | 5 |
| calendar-spring-2027-monitored-withdrawal | Monitored withdrawal forms due to Dean's Office | 3/19/2027 | **5–6** (the title starts on p. 5 and continues on p. 6) |
| calendar-spring-2027-end-of-term | Last day of classes, finals, term ends | 4/23, 4/26–4/30, 5/1/2027 | 6 |

The calendar gives no time for the withdrawal deadline. The 5:00 PM Eastern cutoff comes from `forms-monitored-withdrawal` on SCI Undergraduate Forms. Answers should cite both.

## Sources

| Document | URL | Records |
| --- | --- | --- |
| B.S. in Computer Science (SCI) | sci.pitt.edu/academics/undergraduate-degrees/computer-science | `cs-major-*` (4) |
| Minor in Computer Science (SCI) | …/minors/minor-computer-science | 1 |
| Internship Policies & Procedures (SCI, "Updated December 2025") | …/experiential-learning/internship-policies-procedures | `internship-*` (6) |
| Experiential Learning Courses (SCI) | …/experiential-learning/experiential-learning-courses | `elc-*` (4) |
| Undergraduate Forms (SCI) | …/student-resources/undergraduate-forms | `forms-*` (7) |
| Student Appeals (SCI, undergraduate section only) | …/student-resources/student-appeals | `appeals-*` (9) |
| Undergraduate Admissions (SCI) | …/admissions/undergraduate-admissions | `sci-residency-requirement` |
| Academic Advising (SCI) | …/student-resources/academic-advising | 2 |
| Student Success (SCI) | …/student-resources/student-success | 2 |
| Graduation (SCI) | …/student-resources/graduation | 1 |
| Enrollment (Registrar) | registrar.pitt.edu/enrollment | `registrar-drop`, `-extended-drop`, `-monitored-withdrawal`, `-term-withdrawal-responsibility`, `-full-time-credit-limits` |
| Course Repeat FAQ (Registrar) | registrar.pitt.edu/course-repeat-policy-frequently-asked-questions | 1 |
| Course Repeat regulation (Provost, effective Fall 2025) | provost.pitt.edu/course-repeat | 1 |
| Extended Drop Period Guidelines (PDF) | registrar.pitt.edu/…/ExtendedDropPeriodGuidlines.pdf | 1 |
| Monitored/Late Term Withdrawal FAQ, Fall 2026 (PDF) | registrar.pitt.edu/…/FAQs%20for%20University%20Monitored… | 1 |
| Tutoring Resources (Undergraduate Studies) | undergradstudies.pitt.edu/academics/tutoring-resources | 1 |
| Academic Calendar 2026–2027 (PDF) | registrar.pitt.edu/…/Academic%20Calendar%202026-2027_Apple.pdf | `calendar-*` (8) |

## Known gaps and cautions

- **CS major course lists.** The SCI page loads its core-course, math and capstone-course lists from the catalog widget (`acalog`) in the browser. The static HTML only contains "Loading...", and the catalog blocks scripts. The record therefore holds only the text around these lists. `cs-major-mathematics` keeps "as follows: …" where the list would be. Use the catalog CS program link for the full list after checking it manually.
- **Tutoring.** No source says that CS peer tutoring is free, which courses it covers, or whether walk-ins are accepted. `success-cs-peer-tutoring` supports only "schedule through Navigate360." Answers must state these gaps.
- **Repeat FAQ.** The Registrar course-repeat FAQ page contains an editor's banner: "Before publishing: … pending sign-off". Only the "What counts as an attempt" answers are used, and they match the Provost regulation, which says "All grades other than R or N will count as an attempt." Production search excludes that draft. The SCI and Provost repeat-rule period labels identify the effective term and both covered 2026–27 terms.
- **Provost page header.** The page header reads "Last Modified August 29, 2005" next to "Effective Fall 2025". The 2005 date looks like a typo and is left out of `text`.
- **Left out as stale or volatile.** The Student Success page says UTA/peer tutor applications are open "for Fall 2024". Also left out: named advisors' office hours, peer advisor bios, the Associate Dean's sign-up slots, ceremony dates and graduate-student appeals.
- **Over 700 characters.** `internship-undergrad-eligibility` (771) and `appeals-late-withdrawal` (709) keep their full criteria lists.
- **Enrollment Calendar.** registrar.pitt.edu/calendars/enrollment-calendar renders with JavaScript, so it is linked but not excerpted. The grade-option deadline is not captured for either term.

## Refresh procedure

1. Run `python scripts/check_policies.py`. It fetches each HTML source and checks each fragment separated by an ellipsis, ignoring whitespace. PDF and catalog sources are listed for manual review.
2. For each "Review:" line, open the page. Re-copy the passage from the current wording and update `section` if headings moved. Set `checked` to the review date. Never edit a reviewed passage automatically.
3. PDFs: open the PDF, or run `pdftotext -layout -f N -l N`, and compare every field.
4. New academic year: download the next calendar from registrar.pitt.edu/calendars. Rebuild the eight `calendar-*` rows with new IDs and periods, check each field by hand, and update the table above.
5. Check links: every `url` and `links[].url` should return 200. Catalog links still need checking in a browser.
6. Read the whole diff before committing.
