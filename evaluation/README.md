# Retrieval evaluation

The [30 questions](questions.csv) were committed at `fbff32e` before tuning. Ten are development cases, including the five clickable examples. The remaining 20 include 14 answerable questions, three cases requiring clarification or uncertainty, and three unsupported requests. The expected passages in [required.json](required.json) follow the CSV order within each split. They were labeled against the completed snapshot before scoring.

**Complete retrieval at five** means that every required passage appeared among the first five results. An answer requiring a calendar event and a form fails if only one appears. This is a retrieval test. It does not measure how often generated answers are factually correct.

| Run | Complete retrieval on the 14 answerable cases |
| --- | --- |
| Plain BM25 on the first snapshot | 10/14 |
| First evaluation with course normalization, curated search terms, source pairing and filtering | 13/14 |
| Regression run after inspecting the failure | 14/14 |

The [first run](first-run.json) used `cfa1e43`. The plain baseline missed three questions with abbreviated course codes and one paraphrase about course attempts. The enhanced search recovered those but ranked credit policies above CS 1550 for “What's the credit value for cs 1550?” because the lookup recognized plural “credits” only. The [retest](retest.json) uses the corrected lookup. Report the first run for comparison. The retest questions are no longer unseen.

There are only 14 answerable questions in this hand-authored comparison. The document collection and labels were prepared for this project. This sample cannot establish performance across all Pitt questions. Test with fresh student questions before making broader claims.

## Reproduce

Run from the project root with the Python environment activated.

```sh
python -m evaluation.run --split tune
python -m evaluation.run --output /tmp/ask-pitt-results.json
```

To audit generation, set the server key and add `--live`. This sends the benchmark questions and public passages to Groq and paces requests 15 seconds apart. Inspect each claim against the cited passage, including omitted conditions. Check that personal and ambiguous questions avoid unsupported decisions. Record unavailability and invalid output separately from correct refusals.

## Live checks

On December 25, 2026, a Chromium session submitted each example to the public deployment of `fc0e3f1`. The internship, withdrawal deadline and repeat-policy questions received direct answers. The CS 1501 question quoted the exact prerequisite clause and flagged the missing catalog comparison. The tutoring answer identified Navigate360 and left cost, course availability and walk-ins unresolved. All five had working source controls. The [walkthrough](../docs/walkthrough.mp4) asks the same internship question, opens both citations, then asks about withdrawing. Both are now saved, reviewed answers. It was recorded on a local build of the interface, with both responses coming from the public API.

Later that day the withdrawal question failed the citation check in 8 of 10 direct runs on `openai/gpt-oss-20b`. Each failure joined the deadline from the calendar with the 5 p.m. cutoff from the forms page but cited only the calendar. After the prompt asked for every passage a sentence draws on, 6 of 6 runs passed. The daily quota ran out before the rest of the benchmark could be repeated on that model. On the fallback, `openai/gpt-oss-120b`, 15 of 17 other benchmark questions passed the automatic check. That check compares details with the cited text. It is not a grade for correctness.

During development the model inferred free tutoring from the wording of a question, treated two compatible requirements as a conflict, and dropped alternatives from a prerequisite. The final version separates tutoring from general advising, checks unsupported cost claims, requires different source pages for conflicts and uses the published prerequisite clause for individual eligibility requests. These safeguards do not verify every possible claim. The live checks are a smoke test of five known examples and model responses may vary.

After the collection grew, a small spot check found an error that the automatic check can’t catch. Asked “what grade do i need to pass a class”, `openai/gpt-oss-120b` said that a C is required. Pitt’s table labels only F a failure. Every detail in the answer appeared in the cited passages, so it passed. That question now has a reviewed answer. Measuring how often this happens needs answers graded by a person.

[coverage.json](coverage.json) lists 43 questions and the passages they should reach. `tests/test_search.py` runs them without a model. They were written alongside the new passages, so treat them as regression tests.
