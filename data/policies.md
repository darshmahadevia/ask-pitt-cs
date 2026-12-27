# Policy passages

`policies.json` holds 144 reviewed passages from 44 public Pitt documents. Snapshot checked **2026-12-25**. Course prerequisites are not here; see `courses.md`.

## Record format

Each record has `id`, `title`, `section`, `text`, `url`, `checked`, `period`, `links` and `keywords`.

- **text** is verbatim apart from whitespace. List items are separated by newlines. ` … ` marks omitted text between two verbatim fragments. Each fragment appears in the source in the order shown. Markdown link syntax is removed and only the link label is kept.
- **section** gives the page's heading path, with `›` between levels. Dates printed on the page, such as "Updated December 2025", go here. They are not part of `text`.
- **period** is when a passage applies. A bare term, such as `Fall 2026` or `Summer 2027`, marks events of that term, and search hides them from questions about another. Anything longer is shown but never filters: `Effective Fall 2025`, `Effective Spring 2018 term`, `Effective Fall 2025 · applies to Fall 2026 and Spring 2027`, `Effective May 1, 2024 · updated August 24, 2026` or an FAQ's `Fall 2026 edition`. It is `null` for undated SCI pages, which the UI should label "Undated, checked on 2026-12-25".
- **links** contains only URLs that appear on the source page or that the source page links to. Every URL returned HTTP 200 on 2026-12-25 except `catalog.upp.pitt.edu`, which returns an AWS WAF challenge (HTTP 202) to scripts. The catalog URLs were copied exactly from the SCI pages that link to them.
- **keywords** are search synonyms and both forms of course codes (`cs 1900`, `cs1900`). They are not evidence.

## Calendar rows

The 16 `calendar-*` records come from the [2026–2027 Academic Calendar PDF](https://www.registrar.pitt.edu/sites/default/files/assets/PDF/Academic%20Calendar%202026-2027_Apple.pdf). That is the 25Live print export dated 6/1/26, eight pages, PDF ModDate 2026-06-01. Each line is a labeled row:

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
| calendar-spring-2027-registration | Enrollment appointments, open enrollment for spring | 10/23, 10/26, 11/6, 11/7/2026 | 3 |
| calendar-summer-2027-registration | Open enrollment for summer | 2/12, 2/15/2027 | 5 |
| calendar-fall-2027-registration | Enrollment appointments, open enrollment for fall | 3/19, 3/22, 4/2, 4/3/2027 | 5–6 |
| calendar-fall-2026-breaks | Fall break, Thanksgiving, winter recess | 10/9–10/11, 11/22–11/29, 12/13/2026–1/10/2027 | 3–4 |
| calendar-spring-2027-breaks | MLK Day, spring recess | 1/18, 3/7–3/14/2027 | 5 |
| calendar-spring-2027-exam-conflict | Final exam conflict form due | 3/15/2027 | 5 |
| calendar-spring-2027-grades | Instructors’ grade deadline | 5/4/2027 | 6 |
| calendar-summer-2027-term | Full summer term: classes begin, add/drop, withdrawal, end | 5/10, 5/21, 7/9, 8/14/2027 | 6–8 |

`calendar-spring-2027-breaks` leaves out the rest of the spring recess title, which says University offices stay open except on Spring Holiday.

The calendar gives no time for the withdrawal deadline. The 5:00 PM Eastern cutoff comes from `forms-monitored-withdrawal` on SCI Undergraduate Forms. Answers should cite both.

## What belongs here

A page is added when a CS student needs it to make an academic decision or to find the right office. Dining, parking, housing, sports, events, professor reviews and other majors stay out.

## Sources

| Document | Records |
| --- | --- |
| [B.S. in Computer Science](https://www.sci.pitt.edu/academics/undergraduate-degrees/computer-science) | `cs-major-degree-requirements`, `cs-major-upper-level-electives`, `cs-major-mathematics`, `cs-major-capstone` |
| [Minor in Computer Science](https://www.sci.pitt.edu/academics/undergraduate-degrees/minors/minor-computer-science) | `cs-minor-required-courses` |
| [Internship Policies & Procedures](https://www.sci.pitt.edu/student-resources/experiential-learning/internship-policies-procedures) | `internship-undergrad-eligibility`, `internship-cs1900-position-requirements`, `internship-approval-process`, `internship-cs1900-deadlines`, `internship-cs1900-enrollment`, `internship-capstone-option` |
| [Experiential Learning Courses](https://www.sci.pitt.edu/student-resources/experiential-learning/experiential-learning-courses) | `elc-cs1901-not-capstone`, `elc-cs1906-coop-capstone`, `elc-cs1980-team-project-capstone`, `elc-cs1950-directed-research-capstone` |
| [Undergraduate Forms](https://www.sci.pitt.edu/student-resources/undergraduate-forms) | `forms-monitored-withdrawal`, `forms-withdrawal-counts-as-attempt`, `forms-grade-option-audit`, `forms-declare-major`, `forms-secondary-field-of-study`, `forms-permission-number`, `forms-repeat-course`, `forms-declare-minor`, `forms-gen-ed-best-fit`, `forms-cross-registration` |
| [Student Appeals](https://www.sci.pitt.edu/student-resources/student-appeals) | `appeals-preparing`, `appeals-review-turnaround`, `appeals-undergrad-start-with-advisor`, `appeals-late-withdrawal`, `appeals-late-withdrawal-single-course`, `appeals-late-enrollment-add-drop`, `appeals-credit-overload`, `appeals-course-repeat-fourth-attempt`, `appeals-major-requirement-substitution`, `appeals-time-conflict`, `appeals-gen-ed-substitution` |
| [Undergraduate Admissions](https://www.sci.pitt.edu/admissions/undergraduate-admissions) | `sci-residency-requirement`, `sci-transfer-gpa`, `sci-transfer-courses`, `sci-transfer-deadlines`, `sci-transfer-how-to-start`, `sci-dual-degree`, `sci-reinstatement` |
| [Enrollment](https://www.registrar.pitt.edu/enrollment) | `registrar-drop`, `registrar-extended-drop`, `registrar-monitored-withdrawal`, `registrar-term-withdrawal-responsibility`, `registrar-full-time-credit-limits`, `registrar-enrollment-appointments`, `registrar-holds`, `registrar-advisement-report`, `registrar-auditing`, `registrar-permission-numbers` |
| [Guidelines for the Undergraduate Extended Drop Period](https://www.registrar.pitt.edu/sites/default/files/assets/ExtendedDropPeriodGuidlines.pdf) | `extended-drop-guidelines` |
| [Course Repeat (Office of the Provost Academic Regulation)](https://www.provost.pitt.edu/course-repeat) | `provost-course-repeat-attempts` |
| [University Monitored Withdrawal and Late Term Withdrawal Request Forms FAQ’s](https://www.registrar.pitt.edu/sites/default/files/assets/PDF/FAQs%20for%20University%20Monitored%20Withdrawal%20and%20Late%20Term%20Withdrawal%20Request.pdf) | `registrar-withdrawal-faq-late-exceptions` |
| [Academic Advising](https://www.sci.pitt.edu/student-resources/academic-advising) | `advising-assigned-advisor`, `advising-peer-advisors`, `advising-faculty-mentors`, `advising-prospective-students` |
| [Student Success](https://www.sci.pitt.edu/student-resources/student-success) | `success-cs-peer-tutoring`, `success-appointments`, `success-contact` |
| [Tutoring Resources](https://www.undergradstudies.pitt.edu/academics/tutoring-resources) | `pitt-tutoring-resources` |
| [Graduation](https://www.sci.pitt.edu/student-resources/graduation) | `graduation-apply`, `graduation-grades-posted`, `graduation-no-longer-eligible`, `graduation-transcript-diploma`, `graduation-proof-for-employer`, `graduation-incomplete-grade` |
| [Academic Calendar 2026-2027](https://www.registrar.pitt.edu/sites/default/files/assets/PDF/Academic%20Calendar%202026-2027_Apple.pdf) | `calendar-fall-2026-classes-begin-add-drop`, `calendar-fall-2026-extended-drop`, `calendar-fall-2026-monitored-withdrawal`, `calendar-fall-2026-end-of-term`, `calendar-spring-2027-classes-begin-add-drop`, `calendar-spring-2027-extended-drop`, `calendar-spring-2027-monitored-withdrawal`, `calendar-spring-2027-end-of-term`, `calendar-spring-2027-registration`, `calendar-summer-2027-registration`, `calendar-fall-2027-registration`, `calendar-fall-2026-breaks`, `calendar-spring-2027-breaks`, `calendar-spring-2027-exam-conflict`, `calendar-spring-2027-grades`, `calendar-summer-2027-term` |
| [Dean's List](https://www.sci.pitt.edu/student-resources/deans-list) | `sci-deans-list` |
| [Academic Integrity Policy](https://www.sci.pitt.edu/student-resources/academic-integrity-policy) | `integrity-student-obligations`, `integrity-process`, `integrity-sanctions`, `integrity-grade-grievance`, `integrity-grade-grievance-steps` |
| [Student Organizations](https://www.sci.pitt.edu/student-resources/student-organizations) | `orgs-cs-tech`, `orgs-community` |
| [Career Services](https://www.sci.pitt.edu/student-resources/career-services) | `sci-career-services` |
| [Experiential Learning](https://www.sci.pitt.edu/student-resources/experiential-learning) | `sci-experiential-learning` |
| [Academic Standing for Undergraduate Students (Office of the Provost)](https://www.provost.pitt.edu/academic-standing-undergraduate-students) | `standing-good`, `standing-review`, `standing-notice`, `standing-leave`, `standing-dismissal` |
| [Academic Regulations (Office of the Provost)](https://www.provost.pitt.edu/regulations-guidelines/academic-regulations) | `standing-probation-renamed` |
| [Advanced Standing Credits (Office of the Provost)](https://www.provost.pitt.edu/advanced-standing-credits) | `advanced-standing-tests`, `advanced-standing-transfer` |
| [Incomplete Grade (Office of the Provost)](https://www.provost.pitt.edu/incomplete-grade) | `incomplete-when`, `incomplete-deadline` |
| [Incomplete Grades (Registrar)](https://www.registrar.pitt.edu/faculty-staff/incomplete-grades) | `registrar-incomplete-graduating`, `registrar-incomplete-plan` |
| [Credential Overlap (Office of the Provost)](https://www.provost.pitt.edu/credential-overlap) | `overlap-double-major`, `overlap-accelerated-masters`, `overlap-graduate-courses` |
| [University Grading (Office of the Provost)](https://www.provost.pitt.edu/university-grading) | `grading-points`, `grading-s-nc`, `grading-basis-deadline` |
| [Waitlist Frequently Asked Questions](https://www.registrar.pitt.edu/enrollment/waitlist-frequently-asked-questions) | `waitlist-how-it-works`, `waitlist-join`, `waitlist-position`, `waitlist-passed-over` |
| [Course Repeat Academic Regulation — Frequently Asked Questions](https://www.registrar.pitt.edu/course-repeat-academic-regulation-frequently-asked-questions) | `registrar-repeat-faq-attempts`, `registrar-repeat-faq-gpa`, `registrar-repeat-faq-elsewhere`, `registrar-repeat-faq-transcript` |
| [Transfer & Advanced Standing Support](https://www.registrar.pitt.edu/transfer-credit-and-advanced-standing-support) | `registrar-transfer-current-students` |
| [Final Exams](https://www.registrar.pitt.edu/final-exams) | `exams-conflict-who`, `exams-conflict-how`, `exams-schedule` |
| [Transcripts & Verification](https://www.registrar.pitt.edu/transcripts-verification) | `registrar-transcripts` |
| [Degree Conferral (Graduation) and Diplomas](https://www.registrar.pitt.edu/graduation-diplomas) | `registrar-honors` |
| [PCHE Cross Registration](https://www.registrar.pitt.edu/enrollment/pche-cross-registration) | `registrar-cross-registration` |
| [Tuition Adjustments (Student Payment Center)](https://payments.pitt.edu/tuition-fees/tuition-adjustments) | `resign-how`, `resign-after-60`, `resign-before-add-drop`, `resign-deadline-fall-2026` |
| [Student Academic FAQs (Undergraduate Studies)](https://www.undergradstudies.pitt.edu/student-success/student-academic-faqs) | `faq-struggling`, `faq-miss-class` |
| [Finding Student Employment (Human Resources)](https://www.hr.pitt.edu/students/student-employment/finding-student-employment) | `jobs-find`, `jobs-work-study` |
| [Student Employment FAQs (Human Resources)](https://www.hr.pitt.edu/students/student-employment/student-employment-faqs) | `jobs-hours-pay`, `jobs-off-campus` |
| [SCI General Education Requirements](https://courses.sci.pitt.edu/courses/ger) | `sci-gen-ed-categories` |
| [School of Computing and Information](https://www.sci.pitt.edu/) | `sci-office-contact` |
| [Disability Resources & Services](https://www.wellbeing.pitt.edu/disability-access/disability-resources-services) | `pitt-disability-services` |
| [Technology Help Desk (Pitt Digital)](https://services.pitt.edu/TDClient/33/Portal/Requests/Service/96/Technology-Help-Desk) | `pitt-help-desk` |
| [University Counseling Center](https://www.studentaffairs.pitt.edu/counseling) | `pitt-counseling` |

## Known gaps and cautions

- **CS major course lists.** The SCI page loads its core-course, math and capstone-course lists from the catalog widget (`acalog`) in the browser. The static HTML only contains "Loading...", and the catalog blocks scripts. The record therefore holds only the text around these lists. `cs-major-mathematics` keeps "as follows: …" where the list would be. Use the catalog CS program link for the full list after checking it manually.
- **Tutoring.** No source says that CS peer tutoring is free, which courses it covers, or whether walk-ins are accepted. `success-cs-peer-tutoring` supports only "schedule through Navigate360." Answers must state these gaps.
- **Blocked sites.** financialaid.pitt.edu, admissions.pitt.edu, abroad.pitt.edu and ois.pitt.edu reject automated readers, and the catalog returns a WAF challenge. Financial aid, scholarships, the AP score chart, study abroad and international-student rules are therefore missing. A person has to copy those pages in a browser.
- **SCI catalog rules.** School-level rules that may add to the Provost’s, such as Dean’s List criteria, are in the catalog and not here.
- **Leave of absence.** No current page describes one for undergraduates. The `resign-*` and `sci-reinstatement` records cover leaving a term and returning.
- **Repeat FAQ.** The Registrar replaced its draft page, which carried a “pending sign-off” banner. The `registrar-repeat-faq-*` records use the new page.
- **Two dates for graduating with an incomplete.** SCI’s graduation page allows a grade change up to two weeks after the term. The Registrar caps the lapse deadline at one week, effective Fall 2026. Both are kept and attributed.
- **Two dates for exam conflicts.** The Final Exams page sets the form deadline at the monitored withdrawal deadline, March 19 for Spring 2027. The calendar says March 15. Use the earlier date.
- **Academic integrity.** SCI’s page is dated 2018 and doesn’t mention AI tools. It says only that sources and devices need the instructor’s authorization.
- **Academic probation.** The Provost’s regulation, effective Fall 2026, uses Academic Review, Notice, Leave and Dismissal. “Probation” is kept as a search keyword.
- **Student wiki.** pittcs.wiki is linked from `pitt/pointers.py` for the prerequisite graph, course difficulty and TA questions. It is not indexed.
- **Provost page header.** The page header reads "Last Modified August 29, 2005" next to "Effective Fall 2025". The 2005 date looks like a typo and is left out of `text`.
- **Left out as stale or volatile.** The Student Success page says UTA/peer tutor applications are open "for Fall 2024". Also left out: named advisors' office hours, peer advisor bios, the Associate Dean's sign-up slots, ceremony dates and graduate-student appeals.
- **Over 700 characters.** `internship-undergrad-eligibility` (771) and `appeals-late-withdrawal` (709) keep their full criteria lists.
- **Enrollment Calendar.** registrar.pitt.edu/calendars/enrollment-calendar renders with JavaScript, so it is linked but not excerpted. The grade-option deadline is not captured for either term.

## Refresh procedure

1. Run `python scripts/check_policies.py`. It fetches each HTML source and checks each fragment separated by an ellipsis, ignoring whitespace. PDF and catalog sources are listed for manual review.
2. For each "Review:" line, open the page. Re-copy the passage from the current wording and update `section` if headings moved. Set `checked` to the review date. Never edit a reviewed passage automatically.
3. PDFs: open the PDF, or run `pdftotext -layout -f N -l N`, and compare every field.
4. New academic year: download the next calendar from registrar.pitt.edu/calendars. Rebuild the `calendar-*` rows with new IDs and periods, check each field by hand, and update the table above.
5. Check links: every `url` and `links[].url` should return 200. Catalog links still need checking in a browser.
6. Read the whole diff before committing.
