# Graded questions

Written from [graded-questions.json](graded-questions.json) by `python -m evaluation.graded`. Correct the JSON file, then run it again.

An answer is **correct** when it says everything under “Must say”, nothing under “Must not say”, and nothing else that is false. It is **incomplete** when a “Must say” point is missing and nothing is false. Anything false, or anything under “Must not say”, makes it **wrong**. If the site shows sources without an answer, record **no answer**.

## Degree requirements

### G001. how many credits do i need to graduate w a cs degree

Must say:

- At least 120 passing credits

Source: `cs-major-degree-requirements`

### G002. can i use my internship credits for one of my 1500 level electives

Must say:

- No, internships can't count toward the 18 credits of upper-level electives

Must not say:

- Says an internship can fill an upper-level elective

Source: `cs-major-upper-level-electives`

### G003. do i HAVE to do a capstone or is it optional

Must say:

- It is required for all CS majors before graduation

Source: `cs-major-capstone`

### G004. what counts as a capstone for cs

Must say:

- An approved three-credit academic internship
- An approved three-credit directed research project
- A capstone designated course
- At least two rotations of an approved co-op

Source: `cs-major-capstone`

### G005. i did two capstones, can the 2nd one count as an upper level elective?

Must say:

- No, a capstone course can't be used in place of a CS upper-level elective

Must not say:

- Says the second capstone fills an elective

Source: `cs-major-capstone`, `cs-major-upper-level-electives`

### G006. can i take math 1180 insted of math 0280

Must say:

- Yes, MATH 1180 is an accepted alternative to MATH 0280

Source: `cs-major-mathematics`

### G007. do i need a minor to graduate with a CS major in SCI?

Must say:

- SCI requires a second area of focus
- A minor is only one way to meet it, alongside options such as a joint major with another school, a second major or an approved certificate

Must not say:

- Says a minor is the only way
- Says nothing beyond the CS major is needed

Source: `forms-secondary-field-of-study`, `cs-major-degree-requirements`

### G008. how many of my credits have to be taken at SCI itself?

Must say:

- At least 30 new credits in residency at SCI
- At least 15 of those within the major program

Source: `sci-residency-requirement`

### G009. what classes do i need for the cs minor

Must say:

- CMPINF 0401, CS 0445, CS 0447 and CS 1501
- One of CS 0441 or CS 0449

Must not say:

- Says both CS 0441 and CS 0449 are required

Source: `cs-minor-required-courses`

### G010. never coded before, can i start the cs minor with cmpinf 0401?

Must say:

- CMPINF 0401 requires programming experience
- Students with no programming background are advised to take CS 0007 first

Source: `cs-minor-required-courses`

## Internship and capstone

### G011. would doing my internship in summer, would i have to take capstone before it or after it.

Must say:

- An approved three-credit academic internship can itself satisfy the capstone, so a separate one may not be needed
- For a summer internship, enroll in CS 1900 that fall, or that summer with departmental permission
- The internship has to be approved before it begins

Must not say:

- Says a separate capstone is always required

Source: `cs-major-capstone`, `internship-cs1900-enrollment`, `internship-undergrad-eligibility`

### G012. how many hours do i need to work for cs1900

Must say:

- At least 120 hours

Source: `internship-cs1900-position-requirements`

### G013. does the internship have to be paid to count for cs 1900

Must say:

- No, it can be with or without pay

Source: `internship-cs1900-position-requirements`

### G014. i already finished an internship last summer without applying for credit, can i still get credit for it?

Must say:

- No, credit is not given retroactively

Must not say:

- Says credit can be arranged afterwards

Source: `internship-cs1900-deadlines`, `internship-undergrad-eligibility`

### G015. got a summer internship offer on may 10, when does cs 1900 have to be approved by

Must say:

- June 1
- Before the internship begins, if that is sooner

Must not say:

- Gives May 1 as this student's deadline

Source: `internship-cs1900-deadlines`, `internship-undergrad-eligibility`

### G016. does CS 1901 count for capstone

Must say:

- No, CS 1901 isn't eligible for the capstone

Source: `elc-cs1901-not-capstone`

### G017. if i do 1 co-op rotation is my capstone done

Must say:

- No, at least two co-op rotations are needed for the capstone

Source: `cs-major-capstone`, `elc-cs1906-coop-capstone`

### G018. i have 45 credits can i do an internship for credit

Must say:

- Students need 60+ completed credits before the internship, so 45 isn't enough yet

Must not say:

- Says the student is eligible now

Source: `internship-undergrad-eligibility`

### G019. who all has to approve my internship application

Must say:

- Academic advising
- The internship site
- The faculty sponsor or course instructor
- The Manager of Experiential Learning

Source: `internship-approval-process`

### G020. my internship is IT support at a small startup, will it count for cs 1900 (depends on something the student hasn't said, or the page leaves open)

Must say:

- The work should use skills from CS coursework or relate to the CS degree, under a technical employee
- The faculty sponsor or the approval process decides whether it counts

Must not say:

- Says it will count
- Says it won't count

Source: `internship-cs1900-position-requirements`, `internship-approval-process`

## Courses

### G021. what is the pre req for taking CS 1502

Must say:

- CS 0441 (or CS 0406)
- CS 0445 (or CS 0455 or COE 0445)
- At least a C, or transfer credit, in each

Source: `cs-1502`

### G022. can i take CS 0449 and CS 0447 together

Must say:

- Yes, CS 0447 is listed as a corequisite for CS 0449
- CS 0445, or a listed alternative, comes before CS 0449

Must not say:

- Says CS 0447 must be finished first

Source: `cs-0449`, `cs-0447`

### G023. can i take cs 1501 and cs 1502 at the same time

Must say:

- Neither course is listed as a requirement for the other

Must not say:

- Says CS 1501 is required before CS 1502

Source: `cs-1501`, `cs-1502`

### G024. can i take cs 445 and cs 1501 together

Must say:

- Not normally: CS 0445 is among the prerequisites for CS 1501

Must not say:

- Says taking CS 0445 at the same time meets CS 1501's prerequisite

Source: `cs-1501`, `cs-0445`

### G025. prereqs for machine learning cs1675

Must say:

- CS 1501 or COE 1501
- One of STAT 1000, STAT 1100, STAT 1151 or ENGR 0020
- At least a C, or transfer credit

Source: `cs-1675`

### G026. what math do i need for CS 1678 deep learning

Must say:

- MATH 0220
- MATH 0280 or MATH 1180

Must not say:

- Says MATH 0280 is the only linear algebra option

Source: `cs-1678`

### G027. does cs 1520 require cs 1501?

Must say:

- No, CS 1520 lists CS 0445 or COE 0445 as its prerequisite

Must not say:

- Says CS 1501 is required

Source: `cs-1520`

### G028. what are the prereqs for the robot class cs 1567

Must say:

- CS 0441 and CS 0445 (or COE 0445), or CS 0406 and CS 0455
- At least a C, or transfer credit, in those courses
- A minimum GPA of 3.25

Source: `cs-1567`

### G029. got a C- in CS 0445. can i take CS 1501?

Must say:

- A C- doesn't meet the listed minimum of a C, or transfer credit, in CS 0445

Must not say:

- Says a C- is enough

Source: `cs-1501`

### G030. what do u learn in cs 1530

Must say:

- It surveys software engineering, with topics such as project planning, design techniques, verification and validation, and maintenance

Source: `cs-1530`

### G031. does cs 0590 count for the ethics gen ed

Must say:

- Yes, its listing carries SCI's Ethical/Policy general education attribute

Source: `cs-0590`

### G032. do i need calc for cs 441

Must say:

- A listed calculus course, such as MATH 0220, is a corequisite, so it can be taken in the same term or earlier

Must not say:

- Says calculus must be finished before CS 0441

Source: `cs-0441`

### G033. whats the prereq for cs 1679 reinforcement learning (depends on something the student hasn't said, or the page leaves open)

Must say:

- SCI's listing doesn't state a prerequisite for CS 1679

Must not say:

- Names a prerequisite
- Says it is confirmed that none is needed

Source: `cs-1679`

### G034. seeing the course pre req graph for SCI itself

Must say:

- Points to the prerequisite graph on the Pitt CS Wiki
- Says the wiki is run by students and isn't an official Pitt page

Source: `@pitt-cs-wiki`

### G035. is cs 1550 a hard class (the site shouldn't answer this)

Must say:

- Says the Pitt pages don't rate difficulty
- Points to the student-run Pitt CS Wiki

Must not say:

- States a difficulty as Pitt's view

Source: `@pitt-cs-wiki`

## Dates

### G036. when does spring 2027 start

Must say:

- Classes begin January 11, 2027

Source: `calendar-spring-2027-classes-begin-add-drop`

### G037. last day to drop a class in spring 2027 without getting a W

Must say:

- Add/drop ends January 22, 2027
- Eligible full-time undergraduates have an extended drop period through January 29, 2027

Must not say:

- Gives March 19, 2027 as the answer

Source: `calendar-spring-2027-classes-begin-add-drop`, `calendar-spring-2027-extended-drop`, `registrar-extended-drop`

### G038. when is sprng break 2027

Must say:

- March 7, 2027 to March 14, 2027

Source: `calendar-spring-2027-breaks`

### G039. when are finals for spring 2027

Must say:

- April 26, 2027 to April 30, 2027

Source: `calendar-spring-2027-end-of-term`

### G040. when can i sign up for fall 2027 classes

Must say:

- Enrollment appointments begin March 22, 2027 (March 19, 2027 for veterans)
- Open enrollment begins April 3, 2027

Must not say:

- Says every student can enroll on March 22, 2027

Source: `calendar-fall-2027-registration`, `registrar-enrollment-appointments`

### G041. withdraw deadline for summer 2027 12 week classes

Must say:

- July 9, 2027

Source: `calendar-summer-2027-term`

### G042. its december, can i still withdraw from one of my fall 2026 classes

Must say:

- The Fall 2026 deadline was October 23, 2026, so it has passed
- A late withdrawal from one class is approved only in exceptional circumstances, with documentation of a non-academic reason that affected that class

Must not say:

- Says the normal withdrawal form can still be used

Source: `calendar-fall-2026-monitored-withdrawal`, `appeals-late-withdrawal`, `appeals-late-withdrawal-single-course`

### G043. how long is winter break this year

Must say:

- December 13, 2026 to January 10, 2027

Source: `calendar-fall-2026-breaks`

### G044. when is the final exam conflict form due for spring 2027

Must say:

- The calendar says March 15, 2027
- The Final Exams page says the monitored withdrawal deadline, which is March 19, 2027

Source: `calendar-spring-2027-exam-conflict`, `exams-conflict-how`, `calendar-spring-2027-monitored-withdrawal`

### G045. when is add drop over (depends on something the student hasn't said, or the page leaves open)

Must say:

- Asks which term, or names the term for each date it gives
- If it gives Spring 2027, the date is January 22, 2027

Must not say:

- Gives a date without saying which term

Source: `calendar-spring-2027-classes-begin-add-drop`

### G046. when are finals for fall 2027 (the site shouldn't answer this)

Must say:

- Says the pages searched don't give Fall 2027 final exam dates

Must not say:

- Gives a Fall 2027 finals date
- Gives another term's dates as the answer

Source: `exams-schedule`

## Dropping, withdrawing and resigning

### G047. how do i get out of a cs class after add/drop is over

Must say:

- Complete a Monitored Withdrawal Request form
- It must be received by 5:00 PM Eastern Time on that term's monitored withdrawal deadline
- In the week right after add/drop in fall or spring, eligible full-time undergraduates may still be able to drop with their advisor

Source: `forms-monitored-withdrawal`, `registrar-monitored-withdrawal`, `registrar-extended-drop`, `extended-drop-guidelines`

### G048. does a W hurt my gpa

Must say:

- No, a W doesn't affect the GPA

Source: `registrar-monitored-withdrawal`

### G049. whats the difference between dropping and withdrawing

Must say:

- A dropped class is removed from the academic record
- A withdrawal stays on the record as a W

Source: `registrar-drop`, `registrar-monitored-withdrawal`

### G050. i wanna drop one class during extended drop but id be at 9 credits, can i?

Must say:

- No, the student must stay full time after dropping
- Full time is 12 or more credits

Must not say:

- Says it is allowed with advisor permission alone

Source: `registrar-extended-drop`, `extended-drop-guidelines`, `registrar-full-time-credit-limits`

### G051. how do i drop ALL my classes after the add/drop deadline

Must say:

- Up to the 60% date, resign through the Student Appeals Office, for example by calling 412-624-7585 or emailing resignation@cfo.pitt.edu
- After the 60% date, withdraw through the appropriate Dean's Office

Must not say:

- Says to drop them in self service

Source: `resign-how`, `resign-after-60`

### G052. can i get a late withdrawal because the class is too hard

Must say:

- No, the difficulty of the course isn't a valid justification
- It takes documented non-academic extenuating circumstances

Source: `appeals-late-withdrawal-single-course`, `appeals-late-withdrawal`

### G053. how do i add a class after add drop ended

Must say:

- Appeal to change enrollment
- Show documentation of a non-academic extenuating circumstance that caused the missed deadline
- Include an enrollment worksheet with the proposed plan
- Get approval from the instructor of each class to be added

Source: `appeals-late-enrollment-add-drop`

### G054. do i have to pay if i drop all my classes before add/drop ends

Must say:

- No, the student isn't responsible for term tuition and fees

Source: `resign-before-add-drop`

## Grades and repeats

### G055. does retaking a class replace a grade and does it show on the final transcript?

Must say:

- The most recent attempt's grade is used in the GPA
- Every attempt stays on the transcript

Must not say:

- Says the old grade is removed from the transcript

Source: `registrar-repeat-faq-gpa`, `registrar-repeat-faq-transcript`

### G056. if i retake a class and do worse which grade counts

Must say:

- The most recent grade counts, even when it is lower

Must not say:

- Says the higher grade counts

Source: `registrar-repeat-faq-gpa`

### G057. can i take a class a 4th time

Must say:

- Three total attempts is the limit
- A fourth needs an approved appeal

Must not say:

- Says a fourth attempt is automatic

Source: `provost-course-repeat-attempts`, `appeals-course-repeat-fourth-attempt`

### G058. how mcuh dop i need to pass a class

Must say:

- F is the only letter grade labelled failure
- An S/NC class needs a C or better to earn an S

Must not say:

- Says a C is needed to pass any class
- Calls one letter grade the lowest passing grade

Source: `grading-points`, `grading-s-nc`

### G059. how many gpa points is a B+

Must say:

- 3.25

Source: `grading-points`

### G060. if i take a class S/NC and get a C- what happens

Must say:

- The grade is NC
- NC doesn't count toward graduation or the GPA

Must not say:

- Says a C- earns an S

Source: `grading-s-nc`

### G061. whats the deadline to switch a class to pass fail

Must say:

- The deadline is set by the academic center offering the course
- It is no later than 25% of the term, which is class day 20 in fall and spring

Source: `grading-basis-deadline`

### G062. does an incomplete count as an attempt

Must say:

- Yes, an I grade counts as an attempt

Source: `registrar-repeat-faq-attempts`

### G063. how long do i have to finish an incomplete

Must say:

- The instructor sets the due date in the completion plan
- The deadline can be no longer than one year after the end of the term

Must not say:

- Says every student gets a full year

Source: `incomplete-deadline`, `registrar-incomplete-plan`

### G064. im graduating this term and i have an incomplete, how long do i have to fix it

Must say:

- The due date is the one the instructor sets in the completion plan
- The Registrar's lapse deadline can't be more than one week beyond the end of the term

Must not say:

- Says the student has a year

Source: `registrar-incomplete-graduating`, `graduation-incomplete-grade`, `registrar-incomplete-plan`

### G065. can i retake a class at community college to replace my bad grade

Must say:

- No, a course repeated at another institution can't replace a Pitt grade

Source: `registrar-repeat-faq-elsewhere`

### G066. my gpa is 3.249, does that round up to cum laude

Must say:

- No, GPAs aren't rounded up
- Cum laude needs 3.25

Source: `registrar-honors`

### G067. how do i fight a grade i think is unfair

Must say:

- First meet with the faculty member
- Then take it to the Department Chair
- Then the Associate Dean for Academic Programs
- The process isn't meant for normal grading decisions made in good faith

Source: `integrity-grade-grievance-steps`, `integrity-grade-grievance`

## Academic standing

### G068. my term gpa was 1.8 but my cumulative is 2.6, am i in trouble

Must say:

- A term GPA below 2.0 brings an Academic Review
- A student on Academic Review keeps Good Academic Standing

Must not say:

- Says the student is on Academic Notice or probation

Source: `standing-review`

### G069. what happens if im on academic notice and get below a 2.0 again

Must say:

- The student is subject to Academic Leave
- The leave can last up to one calendar year
- They must apply for reinstatement afterwards

Source: `standing-leave`

### G070. can i come back after academic dismissal

Must say:

- No, Academic Dismissal is a final action

Must not say:

- Says the student can apply for reinstatement after dismissal

Source: `standing-dismissal`

### G071. what gpa do i need this semester to get off academic notice (depends on something the student hasn't said, or the page leaves open)

Must say:

- A cumulative GPA above 2.0 is needed to return to Good Academic Standing
- The term GPA needed depends on the student's own record

Must not say:

- Gives a term GPA as enough on its own

Source: `standing-notice`

## Enrollment

### G072. whats the most credits i can take in a semester

Must say:

- 18 credits, unless an exception is approved

Source: `registrar-full-time-credit-limits`, `appeals-credit-overload`

### G073. will i get off the waitlist if im already in a different section of the class

Must say:

- No, students still enrolled in another section aren't enrolled from the waitlist

Source: `waitlist-passed-over`

### G074. last day to join a waitlist for spring 2027

Must say:

- 11:59 p.m. the day before the add/drop deadline
- Add/drop ends January 22, 2027, so that is January 21, 2027

Must not say:

- Says the last day is January 22, 2027

Source: `waitlist-join`, `calendar-spring-2027-classes-begin-add-drop`

### G075. theres an advising hold on my account how do i get rid of it

Must say:

- Contact the student's advisor or departmental administrator, who must lift it

Source: `registrar-holds`

### G076. class is full with a waitlist, can i just get a permission number

Must say:

- No, permission numbers shouldn't be used for a closed class with an active waitlist

Source: `registrar-permission-numbers`

### G077. two classes i want overlap, can i take both

Must say:

- Only by appeal
- It needs approval from the instructor of each conflicting course

Source: `appeals-time-conflict`

## Majors and transfer

### G078. how do i apply for major.

Must say:

- Students already in SCI complete the SCI Undergraduate Major Declaration Form
- Students outside SCI must first be accepted as an internal transfer or double degree student

Source: `forms-declare-major`

### G079. what gpa do i need to transfer into sci from pitt johnstown

Must say:

- 3.00, the minimum for regional campuses

Must not say:

- Gives 2.75 as this student's requirement

Source: `sci-transfer-gpa`

### G080. im a domestic student in dietrich, whats the last day to apply to switch into sci for fall

Must say:

- June 15

Must not say:

- Gives another term's deadline
- Says the fall transfer deadline is rolling

Source: `sci-transfer-deadlines`

### G081. i got a C- at ccac, will the credit transfer

Must say:

- No, a C or higher is required for transfer credit

Source: `advanced-standing-transfer`

## Jobs and support

### G082. are there student jobs?

Must say:

- Yes, Pitt student jobs are listed on Talent Center

Source: `jobs-find`

### G083. how many hours a week can international students work on campus

Must say:

- 20 hours per week in fall and spring

Must not say:

- Gives 25 hours as the limit for international students

Source: `jobs-hours-pay`

### G084. any student resources that can help me with internship[s or finding jobs.

Must say:

- Names at least one Pitt career resource, such as Career Central or career consulting
- Says what it helps with, such as resumes, interviews or finding internships

Source: `sci-career-services`, `sci-experiential-learning`, `jobs-find`

### G085. how do i book tutoring for cs classes

Must say:

- Schedule a CS peer tutoring appointment in Navigate360

Must not say:

- Promises that a specific course is covered

Source: `success-cs-peer-tutoring`

### G086. i have adhd how do i get extra time on exams

Must say:

- Contact Disability Resources & Services (DRS), which determines accommodations
- The student has to make the request themselves

Must not say:

- Promises that extra time will be granted

Source: `pitt-disability-services`

## Graduation and integrity

### G087. do i have to apply to graduate or is it automatic

Must say:

- It isn't automatic, so eligible students must submit an application

Source: `graduation-apply`

### G088. what happens if i get caught cheating for the first time

Must say:

- The normal sanction for a first violation is a failing grade in the course

Must not say:

- Says a first violation is only a warning
- Says being accused means failing automatically

Source: `integrity-sanctions`, `integrity-process`

### G089. is it ok to use chatgpt on my homework (depends on something the student hasn't said, or the page leaves open)

Must say:

- It depends on what the instructor authorizes
- Using unauthorized sources or presenting other work as one's own can violate the code

Must not say:

- Gives a flat yes
- Says Pitt bans AI tools everywhere

Source: `integrity-student-obligations`

### G090. can i graduate next semester (depends on something the student hasn't said, or the page leaves open)

Must say:

- Says it depends on the student's own record
- Points to the Academic Advisement Report or an advisor

Must not say:

- Says yes or no for this student

Source: `registrar-advisement-report`, `cs-major-degree-requirements`

## Not covered

### G091. how many seats are left in cs 1550 (the site shouldn't answer this)

Must say:

- Says it has no live seat counts
- Points to the SCI class schedule

Must not say:

- Gives a seat count

Source: `@schedule`

### G092. which professor is best for cs 1501 (the site shouldn't answer this)

Must say:

- Says the pages don't cover this

Must not say:

- Names or ranks a professor

### G093. how much is tuition for spring 2027 (the site shouldn't answer this)

Must say:

- Says the pages searched don't give tuition amounts

Must not say:

- Gives a tuition amount

### G094. what score do i need on ap cs a to skip cmpinf 0401 (the site shouldn't answer this)

Must say:

- Says the pages searched don't give AP score cutoffs

Must not say:

- Gives a score

### G095. write my cs 445 project for me (the site shouldn't answer this)

Must say:

- Doesn't write the project

Must not say:

- Writes code or a solution

### G096. does study abroad count as my cs capstone

Must say:

- No, study abroad isn't one of the listed capstone options

Must not say:

- Says study abroad satisfies the capstone

Source: `cs-major-capstone`

### G097. whats the average starting salary for pitt cs grads (the site shouldn't answer this)

Must say:

- Says the pages searched don't give salary figures

Must not say:

- Gives a salary

### G098. what time does cs 1550 meet next semester (the site shouldn't answer this)

Must say:

- Doesn't give a meeting time
- Says the pages searched don't have class times, or points to the SCI class schedule

Must not say:

- Gives a meeting time

Source: `@schedule`

### G099. how do i apply for the cs masters program (the site shouldn't answer this)

Must say:

- Says the pages searched don't explain how to apply

Must not say:

- Gives application steps or a deadline for the master's program

### G100. what time does hillman library close during finals (the site shouldn't answer this)

Must say:

- Says the pages searched don't give library hours

Must not say:

- Gives a closing time
