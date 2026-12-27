# Evaluation

## Current results

`qwen3.5:4b-q4_K_M` answered all 130 questions through Ollama on a 16 GB Apple M4 on December 26, 2026, before and after the app was simplified (commit `c56b7e8`). It is the project's reference model because repeating the test costs nothing. The live site uses `openai/gpt-oss-20b` and `openai/gpt-oss-120b` on Groq, and this version hasn't been graded on them.

| Same model, 130 questions | [Before](local-2026-12-26/README.md) | [After](local-2026-12-26-simplified/grades.json) |
| --- | ---: | ---: |
| Correct | 46 | 79 |
| Correct, with every claim supported by its citation | 33 | 72 |
| Incomplete | 11 | 23 |
| Wrong | 12 | 16 |
| No written answer | 61 | 12 |
| Wrong, as a share of written answers | 18% | 14% |
| Drafts rejected by the citation check | 44 | 6 |
| Median model request | 10.1 s | 4.6 s |

38 questions became correct and 5 stopped being correct (G017, G044, N13, N15 and N29).

**What changed.** Four changes shipped together and weren't tested one at a time, so their separate effects aren't known.

- The old prompt allowed five claims, and the model padded a right first sentence with facts from unrelated passages. The new one asks for a direct answer and at most three sentences.
- The model used to choose “insufficient” before writing anything. It now writes the claims first and labels them after.
- Search dropped topic-specific word lists for stemmed BM25 with one relevance floor, so fewer unrelated passages reach the model.
- The citation check became less strict. It now drops an uncited sentence instead of rejecting the whole draft, lets an answer repeat a student's own grade or date beside the rule's, and no longer requires a deadline's term to be named. Replaying the first run's drafts shows the cost: 34 of the 44 it had blocked now pass, 13 of them correct, 3 incomplete and 18 wrong.

**Since this run.** On December 27 a few live checks found two mistakes on eligibility questions. The site told a student they lacked courses they simply hadn't mentioned, and it said a C- meets a minimum of C. New prompt wording didn't fix them reliably, so the prompt from this run was restored. The page now adds a fixed note under each course rule, and the CS 1501 example asks for the rule instead of a verdict. Both mistakes can still happen.

Search and the citation check were also fixed after two rounds of audits on December 27. The questions haven't been asked again, so every score on this page belongs to the earlier code. Replaying the saved drafts of the run above through the new check accepts 4 of the 6 it had rejected and still accepts all 113 others. The 4 (G007, G023, G074 and N14) were blocked for right details worded differently, such as "120 credits" for "120 passing credits", or for naming the course or term the student asked about. The first run's drafts now pass 37 times out of 44: 15 correct, 4 incomplete and 18 wrong. The check now reads grades such as W and S, so it blocks one correct draft that the simplified check accepted (G037), whose cited calendar row never mentions a W.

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

Search and the prompt use December 26, 2026 as today's date, so runs on different days see the same calendar. The run took 10 minutes on the M4. Answers are written to `evaluation/mine-qwen3.5:4b-q4_K_M.json` and still need grading. [run.json](local-2026-12-26-simplified/run.json) records the settings, commit and file hashes behind the published results.

### Replay saved drafts

`python -m evaluation.replay` runs the first run's saved drafts through the current citation check without calling a model, and prints each decision that changed with its grade. Pass `local-2026-12-26-simplified` to replay the current run. Keep the source snapshot fixed when comparing changes to the check.

## Regression questions

`evaluation.run` scores 30 [questions](questions.csv) against the passages in [required.json](required.json) and compares the search with plain BM25. [coverage.json](coverage.json) lists 43 more questions and the passages they should reach, and `tests/test_search.py` runs them. Both sets were used while building the search, so they catch regressions and say nothing about new questions.

## Earlier versions

These results predate the removal of saved answers, course verdicts and topic-specific prompts. Their files are kept in the repository's history.

- **First search test.** On 14 answerable questions, plain BM25 found every needed passage for 10 and the first tuned search for 13. After the miss was fixed, a rerun found all 14 ([first run](https://github.com/darshmahadevia/ask-pitt-cs/blob/92b48b4/evaluation/first-run.json), [rerun](https://github.com/darshmahadevia/ask-pitt-cs/blob/92b48b4/evaluation/retest.json)).
- **First graded run.** `openai/gpt-oss-120b` on Groq got 56 of 100 questions correct, with 30 unanswered, 9 wrong and 5 incomplete ([answers and grades](https://github.com/darshmahadevia/ask-pitt-cs/blob/92b48b4/evaluation/graded-gpt-oss-120b.json)).
- **First round of fixes.** On `qwen3.5:4b`, correct answers rose from 29 to 48 of the 100 questions used for the fixes, and from 11 to 16 of 30 held back ([before](https://github.com/darshmahadevia/ask-pitt-cs/blob/92b48b4/evaluation/before-qwen3.5-4b.json), [after](https://github.com/darshmahadevia/ask-pitt-cs/blob/92b48b4/evaluation/after-qwen3.5-4b.json)). GPT-6.3 Astra graded these and Claude revised 42 of 143 grades, so don't compare them with the current results.

The [full write-up](https://github.com/darshmahadevia/ask-pitt-cs/blob/92b48b4/evaluation/README.md#earlier-versions) covers the method and limits of each run.
