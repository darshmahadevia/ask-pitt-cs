# Evaluation

## Current results

`qwen3.5:4b-q4_K_M` answered all 130 questions through Ollama on a 16 GB Apple M4 on December 26, 2026, before and after the app was simplified. It is the project's reference model because repeating the test costs nothing. The live site uses `openai/gpt-oss-20b` and `openai/gpt-oss-120b` on Groq, and this version hasn't been graded on them.

| Same model, 130 questions | [Before](local-2026-12-26/README.md) | [After](local-2026-12-26-simplified/grades.json) |
| --- | ---: | ---: |
| Correct | 46 | 79 |
| Correct, with every claim supported by its citation | 33 | 72 |
| Incomplete | 11 | 23 |
| Wrong | 12 | 16 |
| No written answer | 61 | 12 |
| Wrong, as a share of written answers | 18% | 14% |
| Drafts rejected by the citation check | 44 | 6 |
| Median request | 10.1 s | 4.6 s |

38 questions became correct and 5 stopped being correct (G017, G044, N13, N15 and N29).

**What changed.** Three things explain most of the gain.

- The old prompt allowed five claims, and the model padded a right first sentence with facts from unrelated passages. The new one asks for a direct answer and at most three sentences.
- The model used to choose “insufficient” before writing anything. It now writes the claims first and labels them after.
- Search dropped topic-specific word lists for stemmed BM25 with one relevance floor, so fewer unrelated passages reach the model.

**What still goes wrong.** 16 answers are wrong. Most drop a condition or change the strength of a rule. G063 says a student has a year to finish an incomplete, when a year is the maximum. G058 still says a C is needed to pass any class. G086 applies the exam conflict deadline to disability accommodations. The citation check can't catch these, because every detail does appear in the cited passage. Most incomplete answers leave out a second requirement, which is the cost of shorter answers.

**Grading.** [graded-questions.md](graded-questions.md) lists 100 questions with the points a right answer must make, and [new-questions.json](new-questions.json) holds 30 more. An answer is correct only if it makes every point and says nothing false. Opus 5.6 and Gemini Helium graded separately, without knowing which version wrote an answer or what the other decided. They gave the same grade on 106 of the 118 answers and notices. Where they differ, the lower grade counts. The Before column applies that rule to the same two graders' earlier ratings, so it differs from that run's own report, which settled disagreements case by case.

To check that the graders hadn't become more lenient, 30 answers from the first run were hidden among the new ones. Helium repeated its earlier grade on all 30 and Opus on 27, with its other three moving up.

**Limits.** AI models wrote the questions, the expected answers and the grades. No person or Pitt office has checked them. The prompt and search were developed while looking at failures on these questions, so expect lower scores on new ones.

## Search on unseen questions

[search-questions.json](search-questions.json) has 75 questions in student wording, mostly about pages no earlier question had tested. All were committed before the search was changed. The first 45 guided the changes. The other 30 were scored once, after the code was final.

| Every needed page sent to the model | Old search | New search |
| --- | ---: | ---: |
| 30 sealed questions | 27 | 27 |
| 40 answerable questions that guided the changes | 34 | 39 |
| 82 graded questions with indexed sources | 82 | 81 |
| Passages sent per sealed question | 3.7 | 2.9 |

On the sealed questions the new search finds no more pages than the old one. It sends 22% fewer passages and needs about a third less code. The misses are listed in [coverage.py](coverage.py).

## Reproduce

Run from the project root with the Python environment activated.

```sh
python -m evaluation.run --split tune
python -m evaluation.run --output /tmp/ask-pitt-results.json
python -m evaluation.coverage
```

Both commands fail if a question loses a needed passage that isn't a listed miss. They measure what the model is sent, not what it writes.

To repeat the 130 questions, install Ollama, run `ollama pull qwen3.5:4b-q4_K_M`, then:

```sh
python -m evaluation.graded_run qwen3.5:4b-q4_K_M graded-questions.json mine
python -m evaluation.graded_run qwen3.5:4b-q4_K_M new-questions.json mine
```

The run took 10 minutes on the M4. Answers are written to `evaluation/mine-qwen3.5:4b-q4_K_M.json` and still need grading. [run.json](local-2026-12-26-simplified/run.json) records the settings, commit and file hashes behind the published results.

To audit generation, set the server key and add `--live`. This sends the benchmark questions and public passages to Groq and paces requests 15 seconds apart. Inspect each claim against the cited passage, including omitted conditions. Check that personal and ambiguous questions avoid unsupported decisions. Record unavailability and invalid output separately from correct refusals.

### Replay saved drafts

`python -m evaluation.replay` runs the first run's saved drafts through the current citation check without calling a model, and prints each decision that changed with its grade. Pass `local-2026-12-26-simplified` to replay the current run. Keep the source snapshot fixed when comparing changes to the check.

## Earlier versions

These runs predate the removal of saved answers, course verdicts and topic-specific prompts.

[graded-questions.md](graded-questions.md) lists 100 questions in student wording with the points a right answer must make, checked against the cited Pitt pages. An answer is **correct** only if it makes every point and says nothing false. [new-questions.json](new-questions.json) holds 30 more, written before the fixes and left untested until the code was frozen.

The first run used the live code and Groq's `openai/gpt-oss-120b`, the site's backup model. It got **56 of 100** correct, with 30 unanswered, 9 wrong and 5 incomplete, as graded by Claude ([answers and grades](graded-gpt-oss-120b.json)). Most unanswered questions had one of two causes. Search missed the right page, or the citation check rejected a right answer over an odd space, a detail from the student's own question, or a date written as 6/1.

After the fixes, the old and new code were compared on one model, `qwen3.5:4b` running locally, because Groq's free limit would have needed more than a day per run.

| Same model, before and after | Old code | New code |
| --- | --- | --- |
| Fully correct, 100 questions used for the fixes | 29 | 48 |
| Fully correct, 30 questions held back | 11 | 16 |
| Every needed page retrieved, 82 answerable of the 100 | 59 (72%) | 77 (94%) |
| Every needed page in returned sources, same 82 questions | 58 (71%) | 68 (83%) |
| Every needed page retrieved or cited, same 82 questions | 60 (73%) | 79 (96%) |
| Every needed page found, 27 answerable of the 30 | 19 (70%) | 23 (85%) |

The historical `found` field measures retrieval alone. The archived `cited` field lists returned sources, including excerpts when no answer was written. Saved answers could cite additional pages. The union row counts a question if all required pages appear across the two lists. G034 points to a student-run site outside the index and is excluded from the 82.

Compare the columns, not these scores with the 56. A 4-billion-parameter model writes weaker answers than the site's models, so this measures the effect of the code and not the accuracy of the live site. There is no full after-run on the site's own models yet. On the 30 held-back questions alone, the gain in correct answers (7 better, 2 worse) is too small a sample to be sure of. The search figures don't depend on a model.

Answers from both versions were shuffled and graded without showing which version wrote them. GPT-6.3 Astra graded first, then Claude reviewed every grade and changed 42 of 143, mostly where a harmless wording difference had been marked wrong. Astra's own totals rose from 14 to 31 of 100 and from 7 to 12 of 30. Both are kept in [before](before-qwen3.5-4b.json) and [after](after-qwen3.5-4b.json) as `strict_grade` and `grade`. The questions, expected answers and grades were made by AI models and have not been checked by a person or by Pitt.

The comparison also caught a new mistake: “what time does cs 1550 meet” returned a prerequisite rule. It now links to the live class schedule. That fix came after the runs, so the numbers don't include it.

### First search test

The [30 questions](questions.csv) were committed at `fbff32e` before tuning. Ten are development cases, including the five clickable examples. The remaining 20 include 14 answerable questions, three cases requiring clarification or uncertainty, and three unsupported requests. The expected passages in [required.json](required.json) follow the CSV order within each split. They were labeled against the completed snapshot before scoring.

**Complete retrieval at five** means that every required passage appeared among the first five results. An answer requiring a calendar event and a form fails if only one appears. This is a retrieval test. It does not measure how often generated answers are factually correct.

| Run | Complete retrieval on the 14 answerable cases |
| --- | --- |
| Plain BM25 on the first snapshot | 10/14 |
| First evaluation with course normalization, curated search terms, source pairing and filtering | 13/14 |
| Regression run after inspecting the failure | 14/14 |

The [first run](first-run.json) used `cfa1e43`. The plain baseline missed three questions with abbreviated course codes and one paraphrase about course attempts. The enhanced search recovered those but ranked credit policies above CS 1550 for “What's the credit value for cs 1550?” because the lookup recognized plural “credits” only. The [retest](retest.json) uses the corrected lookup. Report the first run for comparison. The retest questions are no longer unseen.

There are only 14 answerable questions in this hand-authored comparison. The document collection and labels were prepared for this project. This sample cannot establish performance across all Pitt questions. Test with fresh student questions before making broader claims.

## Live checks

On December 25, 2026, a Chromium session submitted each example to the public deployment of `fc0e3f1`. The internship, withdrawal deadline and repeat-policy questions received direct answers. The CS 1501 question quoted the exact prerequisite clause and flagged the missing catalog comparison. The tutoring answer identified Navigate360 and left cost, course availability and walk-ins unresolved. All five had working source controls. The [walkthrough](../docs/walkthrough.mp4) asks the same internship question, opens both citations, then asks about withdrawing. It was recorded on a local build of the interface, with both responses coming from the public API.

Later that day the withdrawal question failed the citation check in 8 of 10 direct runs on `openai/gpt-oss-20b`. Each failure joined the deadline from the calendar with the 5 p.m. cutoff from the forms page but cited only the calendar. After the prompt asked for every passage a sentence draws on, 6 of 6 runs passed. The daily quota ran out before the rest of the benchmark could be repeated on that model. On the fallback, `openai/gpt-oss-120b`, 15 of 17 other benchmark questions passed the automatic check. That check compares details with the cited text. It is not a grade for correctness.

During development the model inferred free tutoring from the wording of a question, treated two compatible requirements as a conflict, and dropped alternatives from a prerequisite. The version tested separated tutoring from general advising, checked unsupported cost claims, required different source pages for conflicts and used the published prerequisite clause for individual eligibility requests. These safeguards do not verify every possible claim. The live checks are a smoke test of five known examples and model responses may vary.

After the collection grew, a small spot check found an error that the automatic check can’t catch. Asked “what grade do i need to pass a class”, `openai/gpt-oss-120b` said that a C is required. Pitt’s table labels only F a failure. Every detail in the answer appeared in the cited passages, so it passed. An earlier version used a reviewed answer for that question. The graded answers above measure how often this happens.

[coverage.json](coverage.json) lists 43 questions and the passages they should reach. `tests/test_search.py` runs them without a model. They were written alongside the new passages, so treat them as regression tests.
