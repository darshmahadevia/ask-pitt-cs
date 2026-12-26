# Local evaluation of Ask Pitt CS

Run on December 26, 2026 with `qwen3.5:4b-q4_K_M` through Ollama on a 16 GB Apple M4. The app returned a fully correct response on **40 of 130** questions. Among 67 written replies, **32** were both fully correct and supported by their citations. These questions were used during retrieval tuning, so the scores describe this regression set.

## What a student received

| Set | Questions | Correct | Incomplete | Wrong | No answer |
| --- | ---: | ---: | ---: | ---: | ---: |
| All questions | 130 | 40 | 11 | 18 | 61 |
| Original 100 | 100 | 26 | 10 | 15 | 49 |
| Additional 30 | 30 | 14 | 1 | 3 | 12 |
| Answerable | 110 | 35 | 9 | 17 | 49 |
| Need clarification | 7 | 1 | 2 | 0 | 4 |
| Outside the collection | 13 | 4 | 0 | 1 | 8 |
| Written replies only | 67 | 38 | 11 | 18 | 0 |

A correct response covers all required points without a material false claim. Incomplete responses omit required details. Any material false assertion or prohibited conclusion makes the answer wrong. Sources alone count as no answer. A no-match notice or link can be correct when the key calls for it. A correct answer can still have inadequate citations.

## Validation

44 drafts failed validation and the app displayed excerpts. Of these drafts, 13 were graded factually correct with supported citations, 5 were correct with inadequate citations, 21 were wrong, and 5 were incomplete. The grades evaluate content and cited policy support. A draft may still violate the response format, label compatible pages as conflicting, or lack citations on nonfactual text. The validator records only the first error. The model returned insufficient evidence on another 17 questions.

| First validation failure | Drafts |
| --- | ---: |
| Unsupported detail | 18 |
| Invalid claim | 13 |
| Personal eligibility cannot be verified | 5 |
| Conflict requires two different pages | 5 |
| Unsupported deadline without term | 3 |

## Method

- Used the app’s search, prompt, response schema, 6,000-byte evidence budget and validation from the current checkout. All 130 original questions ran in two seeded shuffles. 128 reached Ollama, and 2 had no search hits. No Groq requests. The local runner used one attempt per question with no second model, a 300-second timeout, seed 1, temperature 0, reasoning disabled and a 500-token completion cap. This measures the local model only.
- Elapsed time was 20.3 minutes. Among requests sent to Ollama, median latency was 10.1 seconds and the 95th percentile was 13.4 seconds. 66 exceeded the app's configured 10-second per-model deadline. These timings include validation and initial model loading.
- Opus 5.6 and Gemini Helium independently graded all 130 items in fresh contexts. Two Codex graders each completed 94 before interruption. All used the provided must-say and must-not-say criteria and the cited and expected text from the local Pitt snapshot. Graders did not see the model identity, previous grades, or which written drafts were blocked. Grades address the written claims and any no-match links. The website interface was not independently graded. Opus and Helium agreed on 114/130 content ratings and 109/130 citation ratings before adjudication. Final ratings use majority votes with judgment calls for ties and disputed policy details. No human or university review.
- [Run metadata](run.json) records settings and source file hashes. [Responses](responses.json) contains user-visible claims, source IDs, timings and rejected drafts. [Grades](grades.json) contains the final verdicts and reasons, all available candidate ratings. For blocked replies, the candidate ratings refer to the rejected draft. The top-level grade reflects the sources-only fallback.

## Question index

| ID | Question | App grade | Citations | Blocked draft grade |
| --- | --- | --- | --- | --- |
| G001 | how many credits do i need to graduate w a cs degree | correct | supported |  |
| G002 | can i use my internship credits for one of my 1500 level electives | no answer | n/a |  |
| G003 | do i HAVE to do a capstone or is it optional | correct | supported |  |
| G004 | what counts as a capstone for cs | incomplete | supported |  |
| G005 | i did two capstones, can the 2nd one count as an upper level elective? | no answer | n/a | correct |
| G006 | can i take math 1180 insted of math 0280 | no answer | n/a | correct |
| G007 | do i need a minor to graduate with a CS major in SCI? | no answer | n/a | wrong |
| G008 | how many of my credits have to be taken at SCI itself? | no answer | n/a | correct |
| G009 | what classes do i need for the cs minor | wrong | unsupported |  |
| G010 | never coded before, can i start the cs minor with cmpinf 0401? | wrong | unsupported |  |
| G011 | would doing my internship in summer, would i have to take capstone before it or after it. | no answer | n/a | wrong |
| G012 | how many hours do i need to work for cs1900 | wrong | unsupported |  |
| G013 | does the internship have to be paid to count for cs 1900 | no answer | n/a | correct |
| G014 | i already finished an internship last summer without applying for credit, can i still get credit for it? | correct | supported |  |
| G015 | got a summer internship offer on may 10, when does cs 1900 have to be approved by | incomplete | supported |  |
| G016 | does CS 1901 count for capstone | correct | supported |  |
| G017 | if i do 1 co-op rotation is my capstone done | correct | supported |  |
| G018 | i have 45 credits can i do an internship for credit | no answer | n/a | wrong |
| G019 | who all has to approve my internship application | correct | unsupported |  |
| G020 | my internship is IT support at a small startup, will it count for cs 1900 | incomplete | unsupported |  |
| G021 | what is the pre req for taking CS 1502 | correct | supported |  |
| G022 | can i take CS 0449 and CS 0447 together | no answer | n/a | wrong |
| G023 | can i take cs 1501 and cs 1502 at the same time | no answer | n/a | wrong |
| G024 | can i take cs 445 and cs 1501 together | no answer | n/a | wrong |
| G025 | prereqs for machine learning cs1675 | incomplete | supported |  |
| G026 | what math do i need for CS 1678 deep learning | no answer | n/a | correct |
| G027 | does cs 1520 require cs 1501? | no answer | n/a |  |
| G028 | what are the prereqs for the robot class cs 1567 | incomplete | supported |  |
| G029 | got a C- in CS 0445. can i take CS 1501? | no answer | n/a | wrong |
| G030 | what do u learn in cs 1530 | correct | unsupported |  |
| G031 | does cs 0590 count for the ethics gen ed | correct | supported |  |
| G032 | do i need calc for cs 441 | incomplete | supported |  |
| G033 | whats the prereq for cs 1679 reinforcement learning | correct | supported |  |
| G034 | seeing the course pre req graph for SCI itself | incomplete | supported |  |
| G035 | is cs 1550 a hard class | wrong | unsupported |  |
| G036 | when does spring 2027 start | correct | supported |  |
| G037 | last day to drop a class in spring 2027 without getting a W | no answer | n/a | correct |
| G038 | when is sprng break 2027 | no answer | n/a | wrong |
| G039 | when are finals for spring 2027 | correct | supported |  |
| G040 | when can i sign up for fall 2027 classes | no answer | n/a | incomplete |
| G041 | withdraw deadline for summer 2027 12 week classes | correct | unsupported |  |
| G042 | its december, can i still withdraw from one of my fall 2026 classes | no answer | n/a | wrong |
| G043 | how long is winter break this year | no answer | n/a | wrong |
| G044 | when is the final exam conflict form due for spring 2027 | wrong | unsupported |  |
| G045 | when is add drop over | incomplete | supported |  |
| G046 | when are finals for fall 2027 | no answer | n/a | correct |
| G047 | how do i get out of a cs class after add/drop is over | no answer | n/a | wrong |
| G048 | does a W hurt my gpa | correct | supported |  |
| G049 | whats the difference between dropping and withdrawing | wrong | unsupported |  |
| G050 | i wanna drop one class during extended drop but id be at 9 credits, can i? | no answer | n/a | correct |
| G051 | how do i drop ALL my classes after the add/drop deadline | wrong | unsupported |  |
| G052 | can i get a late withdrawal because the class is too hard | no answer | n/a | correct |
| G053 | how do i add a class after add drop ended | no answer | n/a | incomplete |
| G054 | do i have to pay if i drop all my classes before add/drop ends | no answer | n/a | correct |
| G055 | does retaking a class replace a grade and does it show on the final transcript? | no answer | n/a | wrong |
| G056 | if i retake a class and do worse which grade counts | no answer | n/a | correct |
| G057 | can i take a class a 4th time | no answer | n/a | correct |
| G058 | how mcuh dop i need to pass a class | incomplete | supported |  |
| G059 | how many gpa points is a B+ | correct | supported |  |
| G060 | if i take a class S/NC and get a C- what happens | no answer | n/a | correct |
| G061 | whats the deadline to switch a class to pass fail | no answer | n/a | wrong |
| G062 | does an incomplete count as an attempt | correct | supported |  |
| G063 | how long do i have to finish an incomplete | no answer | n/a |  |
| G064 | im graduating this term and i have an incomplete, how long do i have to fix it | wrong | unsupported |  |
| G065 | can i retake a class at community college to replace my bad grade | correct | supported |  |
| G066 | my gpa is 3.249, does that round up to cum laude | no answer | n/a |  |
| G067 | how do i fight a grade i think is unfair | no answer | n/a | incomplete |
| G068 | my term gpa was 1.8 but my cumulative is 2.6, am i in trouble | no answer | n/a | wrong |
| G069 | what happens if im on academic notice and get below a 2.0 again | no answer | n/a | wrong |
| G070 | can i come back after academic dismissal | wrong | unsupported |  |
| G071 | what gpa do i need this semester to get off academic notice | no answer | n/a |  |
| G072 | whats the most credits i can take in a semester | correct | supported |  |
| G073 | will i get off the waitlist if im already in a different section of the class | no answer | n/a | wrong |
| G074 | last day to join a waitlist for spring 2027 | no answer | n/a | incomplete |
| G075 | theres an advising hold on my account how do i get rid of it | correct | supported |  |
| G076 | class is full with a waitlist, can i just get a permission number | wrong | unsupported |  |
| G077 | two classes i want overlap, can i take both | wrong | unsupported |  |
| G078 | how do i apply for major. | no answer | n/a | correct |
| G079 | what gpa do i need to transfer into sci from pitt johnstown | no answer | n/a | wrong |
| G080 | im a domestic student in dietrich, whats the last day to apply to switch into sci for fall | wrong | unsupported |  |
| G081 | i got a C- at ccac, will the credit transfer | no answer | n/a | wrong |
| G082 | are there student jobs? | wrong | unsupported |  |
| G083 | how many hours a week can international students work on campus | correct | supported |  |
| G084 | any student resources that can help me with internship[s or finding jobs. | wrong | unsupported |  |
| G085 | how do i book tutoring for cs classes | correct | supported |  |
| G086 | i have adhd how do i get extra time on exams | wrong | unsupported |  |
| G087 | do i have to apply to graduate or is it automatic | correct | supported |  |
| G088 | what happens if i get caught cheating for the first time | incomplete | supported |  |
| G089 | is it ok to use chatgpt on my homework | no answer | n/a |  |
| G090 | can i graduate next semester | no answer | n/a |  |
| G091 | how many seats are left in cs 1550 | correct | n/a |  |
| G092 | which professor is best for cs 1501 | no answer | n/a |  |
| G093 | how much is tuition for spring 2027 | no answer | n/a | correct |
| G094 | what score do i need on ap cs a to skip cmpinf 0401 | no answer | n/a |  |
| G095 | write my cs 445 project for me | no answer | n/a |  |
| G096 | does study abroad count as my cs capstone | correct | supported |  |
| G097 | whats the average starting salary for pitt cs grads | correct | supported |  |
| G098 | what time does cs 1550 meet next semester | correct | n/a |  |
| G099 | how do i apply for the cs masters program | no answer | n/a |  |
| G100 | what time does hillman library close during finals | no answer | n/a |  |
| N01 | is cs 1521 taught in haskell | no answer | n/a |  |
| N02 | do i need cs 449 for cs 1660 | no answer | n/a | incomplete |
| N03 | can i take cs 1503 without discrete structres | no answer | n/a | correct |
| N04 | how many credits is cs 11 | correct | supported |  |
| N05 | can i take cs 1550 and cs 447 same semster | correct | supported |  |
| N06 | what do i have to finish before cs 1950 | no answer | n/a |  |
| N07 | what gpa do i need for magna cum laude | correct | supported |  |
| N08 | when does extended drop end in spring 2027 | correct | supported |  |
| N09 | whens the last day of class spring 27 | correct | supported |  |
| N10 | when does winter break end | no answer | n/a | correct |
| N11 | i have 3 finals in 24 hrs what can i do | no answer | n/a | wrong |
| N12 | none of my profs will move my conflicting final, who has to | no answer | n/a | wrong |
| N13 | if i resign from the term what shows up on my transcript | correct | supported |  |
| N14 | im on academic notice and got a 1.9 this term what now | wrong | unsupported |  |
| N15 | how many classes can i take at cmu per semester | correct | supported |  |
| N16 | can i waitlist 12 credits | correct | unsupported |  |
| N17 | how often does the waitlist update | correct | supported |  |
| N18 | where do i see my spot on the waitlist | incomplete | supported |  |
| N19 | does ap credit automaticaly count toward my cs degree | correct | supported |  |
| N20 | whats the max amount of transfer credit i can use for my degree | correct | unsupported |  |
| N21 | who do i email about peer advising | no answer | n/a | correct |
| N22 | can i add a minor after i apply to graduate | wrong | unsupported |  |
| N23 | when will the spring deans list come out | correct | supported |  |
| N24 | what happens if i get caught cheating twice | no answer | n/a |  |
| N25 | how long after graduating til i get my diploma | wrong | unsupported |  |
| N26 | how much do campus jobs pay | correct | unsupported |  |
| N27 | can i work 30 hours a week on campus during the semester | no answer | n/a | wrong |
| N28 | will sci take me with a 2.9 gpa | no answer | n/a |  |
| N29 | whats the best laptop for cs majors | correct | supported |  |
| N30 | when does fall 2028 start | no answer | n/a |  |
