# SCI undergraduate CS course descriptions

Source: [SCI course descriptions](https://courses.sci.pitt.edu/courses). Checked 2026-12-25. 62 undergraduate CS courses.

**Coverage:** SCI listing only. Catalog comparison unavailable. Descriptions are undated on the SCI site. Current sections (times, rooms, instructors) and term-specific topic lists are excluded; follow each course link or the [SCI class schedule](https://courses.sci.pitt.edu/) for live sections.

## Refreshing

Generated from `data/courses.json`; do not edit by hand. From the repository root:

```sh
python scripts/refresh_courses.py --dry-run   # fetch, validate, print added/removed/changed ids
python scripts/refresh_courses.py             # same, then rewrite data/courses.json and data/courses.md
python -m pytest tests/test_courses.py        # offline checks of the parser and committed data
```

The command makes one request for the index plus one per CS course numbered below 2000, sequentially with a 1.5 s delay (`--delay`). It keeps only pages whose Academic Career is Undergraduate. Any failed or empty download, or a page without credits, exits with status 1 and writes nothing. Courses without a description are kept with a warning. Review the printed changes and `git diff data/` before committing. `--checked YYYY-MM-DD` sets the date stamp (default today).

## Courses

### CS 0004 INTRODUCTION TO COMPUTER PROGRAMMING-BASIC

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

This is a first course in computer science. It is designed to be of special interest to students majoring in one of the social sciences or humanities. Objectives of this course include use of the computer in an interactive environment; problem analysis and the development of algorithms; learning the basic language; designing; coding; and documenting programs using techniques of good programming style.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Attributes: DSAS Algebra General Ed. Requirement, DSAS Algebra General Ed. Requirement, DSAS Quant.-Formal Reason General Ed. Requirement, DSAS Quant.-Formal Reason General Ed. Requirement

Minimum Credits: 3

Maximum Credits: 3

- [CS 0004 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-0004)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 0007 INTRODUCTION TO COMPUTER PROGRAMMING

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

This is a first course in computer science programming. It is recommended for those students intending to major in computer science who do not have the required background for the School of Computing and Information's intermediate programming class. It may also be of interest to students majoring in one of the social sciences or humanities. The focus of the course is on problem analysis and the development of algorithms and computer programs in a modern high-level language.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: Enrollment blocked if currently or previously enrolled in CS 0401 or CMPINF 0401 or CS 0422 or CS 0417 or CS 0457 or CS 0445 or CS 0455

Course Attributes: DSAS Algebra General Ed. Requirement, DSAS Quant.-Formal Reason General Ed. Requirement

Minimum Credits: 3

Maximum Credits: 3

- [CS 0007 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-0007)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 0008 INTRODUCTION TO COMPUTER PROGRAMMING WITH PYTHON

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

This is course is designed as a first course in computer science programming. It is recommended for those students majoring in one of the natural sciences, social sciences, or humanities who wish to learn the fundamentals of programming. It is also useful to students intending to major in computer science who do not have the required background for CS 0401. The focus of this course is on problem analysis, the development of algorithms and computer programs in python. Instruction will be provided to students interested in taking CS 401 in converting python programs to Java.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Attributes: DSAS Quant.-Formal Reason General Ed. Requirement, DSAS Quant.-Formal Reason General Ed. Requirement

Minimum Credits: 3

Maximum Credits: 3

- [CS 0008 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-0008)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 0010 INTRODUCTION TO COMPUTING FOR SYSTEMS ENGINEERS

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

All of the CS 001X courses will introduce students to the concepts of computing and computer programming. Students in these courses will learn how a computer works and how to write programs in order to use the computer as a problem solving tool. A major focus of the class will be on developing problem-solving skills (e.g., how to decompose a problem into more manageable parts and how to combine those parts into an overall solution). CS 0010 in particular will focus on problems related to IoT and engineering. Students will be required to purchase a Raspberry Pi and sensors in order to complete the projects and labs assigned throughout the course.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Minimum Credits: 4

Maximum Credits: 4

- [CS 0010 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-0010)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 0011 INTRODUCTION TO COMPUTING FOR SCIENTISTS

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

All of the CS 001X courses will introduce students to the concepts of computing and computer programming. Students in these courses will learn how a computer works and how to write programs in order to use the computer as a problem solving tool. A major focus of the class will be on developing problem-solving skills (e.g., how to decompose a problem into more manageable parts and how to combine those parts into an overall solution). CS 0011 in particular will focus on problems related to the natural sciences with an emphasis on computational biology. Domain-specific projects and labs will be assigned throughout the course to encourage students in the natural sciences to apply computing to their field of study.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Attributes: DSAS Quant.-Formal Reason General Ed. Requirement

Minimum Credits: 4

Maximum Credits: 4

- [CS 0011 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-0011)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 0012 INTRODUCTION TO COMPUTING FOR THE HUMANITIES

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

All of the CS 001X courses will introduce students to the concepts of computing and computer programming. Students in these courses will learn how a computer works and how to write programs in order to use the computer as a problem solving tool. A major focus of the class will be on developing problem-solving skills (e.g., how to decompose a problem into more manageable parts and how to combine those parts into an overall solution). CS 0012 in particular will focus on problems related to the humanities and allied social sciences. Domain-specific projects and labs will be assigned throughout the course to encourage students in these fields to apply computing to their studies.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Attributes: DSAS Quant.-Formal Reason General Ed. Requirement

Minimum Credits: 4

Maximum Credits: 4

- [CS 0012 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-0012)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 0090 SUSTAINABILITY AND COMPUTING

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

What is the environmental impact of websites such as Facebook or Amazon? How is society affected by throwing away old computers? The purpose of this course is to introduce the intersection of computers and society. Sustainability will be used as a concept to bridge the tradeoffs between technological and ecological forces. Topics include but are not limited to: energy production, e-books, telecommuting and e-waste. No computer programming or math background required.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: Letter Grade

Minimum Credits: 3

Maximum Credits: 3

- [CS 0090 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-0090)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 0134 WEB SITE DESIGN AND DEVELOPMENT

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

This course will provide a basic understanding of the methods and techniques of developing a simple to moderately complex web site. Using the current standard web page language, students will be instructed on creating and maintaining a simple web site. After the foundation language has been established, the aid of an internet editor will be introduced. A second web-based language will be included to further enhance the web sites.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Minimum Credits: 3

Maximum Credits: 3

- [CS 0134 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-0134)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 0155 DATA WITCHCRAFT

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

This course is an Introduction to Data Science for Beginners, designed as a second course in computer science for students who already have some programming background. The course aims to introduce students to basic data management technologies and data analytics skills while building their programming expertise with specific data-related skills and hands-on experience. We will use real-life examples/data to the extent possible and utilize the Python programming language for all projects

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: CS 0007 or 0010 or 0011 or 0012 or CMPINF 0401 or CS 0401 or CS 0417 or CS 0457 or CS 0422; Enrollment blocked if currently or previously enrolled in CS 0445 or 0455 or INFSCI 0510

Course Attributes: DSAS Quant.-Formal Reason General Ed. Requirement

Minimum Credits: 3

Maximum Credits: 3

- [CS 0155 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-0155)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 0207 JAVA FOR INTERMEDIATE PROGRAMMERS

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

This course is designed to transition students who can program at an intermediate level into the Java programming language. It focuses on the Java object model and object-oriented programming with Java.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: INFSCI 0201 or ECE 0301; Enrollment blocked if currently or previously enrolled in CS 0401 or CMPINF 0401 or CS 0422 or CS 0417 or CS 0457 or CS 0445 or CS 0455

Minimum Credits: 1

Maximum Credits: 1

- [CS 0207 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-0207)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 0334 INTERMEDIATE WEB SITE DESIGN AND DEVELOPMENT

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

The course will consist of advanced implementations of both markup as well as scripting languages. In addition, students will be introduced to a graphical interface application that will allow them to explore concepts of server side web development. A reflective programming language and database application will be used to introduce the server side web development concepts.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: Letter Grade

Course Requirements: PREQ: CS 0007 or 0134 or 0401 or INFSCI 0017 (Min Grade 'C' or Transfer)

Minimum Credits: 3

Maximum Credits: 3

- [CS 0334 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-0334)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 0441 DISCRETE STRUCTURES FOR CS

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

The purpose of this course is to understand and use (abstract) discrete structures that are backbones of computer science. In particular, this class is meant to introduce logic, proofs, sets, relations, functions, counting, and probability, with an emphasis on applications in computer science.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: CREQ: MATH 0220 or 0230 or 0235 or 0140 or 0221 or 0231 (Min Grade 'C' or Transfer) or (Plan: CSCI-MN and MATH 0120)

Minimum Credits: 3

Maximum Credits: 3

- [CS 0441 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-0441)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 0445 ALGORITHMS AND DATA STRUCTURES 1

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

This course emphasizes the study of the basic data structures of computer science (stacks, queues, trees, lists) and their implementations using the java language. Included in this study are programming techniques that use recursion, reference variables, and dynamic memory allocation. Students in this course are also introduced to various searching and sorting methods and also expected to develop an intuitive understanding of the complexity of these algorithms.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: CMPINF 0401 or CS 0401 or COE 0401 or 0422 or CIST 0150 or CS 0207 (MIN GRADE 'C' or Transfer); Enrollment blocked if enrolled or previously enrolled in CS 0245

Minimum Credits: 3

Maximum Credits: 3

- [CS 0445 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-0445)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 0447 COMPUTER ORGANIZATION AND ASSEMBLY LANGUAGE

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

The purpose of this course is to study the components of computing systems common to most computer architectures. In particular, this class is meant to introduce data representation, types of processors, memory types and hierarchy, and device drivers. The students will learn MIPS assembly language, the design of arithmetic and logic units, and basic designs for RISC processors.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: CREQ: CS 0445 or COE 0445 or 0458 (Min Grade 'C' or Transfer)

Minimum Credits: 3

Maximum Credits: 3

- [CS 0447 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-0447)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 0449 INTRODUCTION TO SYSTEMS SOFTWARE

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

This course covers topics related to the interface of hardware and software. It covers device interfaces and hardware synchronization at the lowest level of the operating system, the linkage of operating system services to application software, and the fundamental mechanisms for computer communications.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: CS 0445 or CS 0455 (Min Grade 'C' or Transfer); CREQ: CS 0447 or CS 0456 or COE 0447 or COE 0147

Minimum Credits: 3

Maximum Credits: 3

- [CS 0449 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-0449)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 0590 SOCIAL IMPLICATIONS OF COMPUTING TECHNOLOGY

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: CS 0004 or 0007 or 0008 or 0010 or 0011 or 0012 or 0015 or 0101 or 0401 or CMPINF 0401 (Min Grade 'C' or Transfer for All Listed Courses)

Course Attributes: SCI Polymathic Contexts: Ethical/Policy GE. Req., Writing Intensive Course (WRIT)

Minimum Credits: 3

Maximum Credits: 3

- [CS 0590 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-0590)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 0699 SPECIAL TOPICS IN COMPUTER SCIENCE

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

Various topics in Computer Science will be introduced and discussed. This course in not part of the Computer Science major.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Minimum Credits: 3

Maximum Credits: 3

- [CS 0699 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-0699)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1501 ALGORITHMS AND DATA STRUCTURES 2

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

As the second in a two-course sequence on algorithms and data structures, this course covers a broad range of the most commonly used algorithms. Some examples include algorithms for searching, encryption, compression, graphs, and dynamic programming. The students will implement and test several algorithms. The course is programming intensive.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: (CS 0441 or CS 0406) and ((CS 0445 or CS 0455 or COE 0445) or (CS 0245 and CS 0207)); (MIN GRADE 'C' or Transfer FOR ALL COURSES LISTED)

Minimum Credits: 3

Maximum Credits: 3

- [CS 1501 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1501)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)
- [Pitt 2026-27 catalog entry (not verified; comparison unavailable)](https://catalog.upp.pitt.edu/preview_course_nopop.php?catoid=241&coid=1382246)

### CS 1502 FORMAL METHODS IN COMPUTER SCIENCE

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

The course is an introduction to the theory of information and computation as a physical phenomenon. The course covers standard formalizations of computational concepts and proofs of noteworthy implications of these formalizations. Typical topics include: finite automata, computability, reducibility, and complexity.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: (CS 0441 or CS 0406) and (CS 0445 or CS 0455 or COE 0445) ; (MIN GRADE C' or Transfer FOR ALL COURSES LISTED)

Minimum Credits: 3

Maximum Credits: 3

- [CS 1502 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1502)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1503 MATHEMATICAL FOUNDATIONS OF MACHINE LEARNING

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

This introductory course will cover the essential foundational ideas in probability and statistics. We will then discuss the standard applications of these foundational ideas to understand and analyze data, using computational methods, that all computer scientists should know.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: (CS 0441 or CS 0406) and (MATH 0280 or MATH 1180 or MATH 1185); (MIN GRADE 'C' or Transfer FOR ALL COURSES LISTED)

Minimum Credits: 4

Maximum Credits: 4

- [CS 1503 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1503)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1510 ALGORITHM DESIGN

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

This course will cover methods and strategies that are useful for the design of nonnumeric algorithms. Students are expected to design their own algorithms.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: [(CS 1501 or COE 1501) and CS 1502] or (CS 0458 and CS 1710); MIN GRADE 'C' or Transfer FOR ALL COURSES LISTED

Course Attributes: Writing Intensive Course (WRIT)

Minimum Credits: 3

Maximum Credits: 3

- [CS 1510 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1510)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1511 THEORY OF COMPUTATION

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

Understanding the theory of computation provides deeper insights into various topics in computer science. This is an introductory level theory course. The aim of this course is to study the power (or lack of it) of various models of computation. Topics to be covered include automata, formal languages, computability, and computational complexity.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: CS 1502; (MIN GRADE 'C' or Transfer FOR ALL COURSES LISTED)

Minimum Credits: 3

Maximum Credits: 3

- [CS 1511 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1511)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1520 PROGRAMMING LANGUAGE FOR WEB APPLICATIONS

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

Various programming paradigms will be studied using java and scripting languages. The use of java in programming web based applications, network applications, and the use of the extensive java libraries will be studied. The programming paradigm of building software by gluing components will be explored through the use of scripting languages such as perl and JavaScript. Applications include developing guis and internet programming.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: CS 0445 or COE 0445; (MIN GRADE 'C' or Transfer)

Minimum Credits: 3

Maximum Credits: 3

- [CS 1520 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1520)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1521 FUNCTIONAL PROGRAMMING: THEORY AND PRACTICE

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

This course introduces a programming paradigm called functional programming. Students will learn basic principles of functional programming using the Haskell language. Verification in functional programming is possible due to functions are written as specifications. Students will also learn how to use structural and mathematical inductions to prove (verify) properties of functions. The Lambda calculus, which is a precursor of functional programming languages will be introduced as well. An introduction to Category theory will be covered to help understand properties related to Monad. Various applications of functional programming will be discussed such as parsing, data processing, and components of web application. Students will also learn how to turn a Haskell program into a standalone application as well as a library that can be used by other programming language such as C.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: Letter Grade

Minimum Credits: 3

Maximum Credits: 3

- [CS 1521 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1521)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1530 SOFTWARE ENGINEERING

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

The purpose of this course is to provide a general survey of software engineering. Some of the topics covered include: project planning and management, design techniques, verification and validation, and software maintenance. Particular emphasis is on a group project in which a group of students implement a system from its specification.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: CS 0445 or COE 0445; (MIN GRADE 'C' or Transfer)

Minimum Credits: 3

Maximum Credits: 3

- [CS 1530 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1530)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1538 INTRODUCTION TO SIMULATION

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

The course introduces students to the concepts, definitions, techniques applicable to the simulation of systems. Both continuous and discrete modeling are covered, with emphasis on the latter. The objective of this course is to familiarize the students with several modern discrete simulation languages, and their use in modeling. Topics include: systems characterization, classification, and modeling; pertinence of probability and statistics theory for stochastic processes and model measurement; discrete systems simulation viewpoints; software modeling techniques.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: CS 0447 and (STAT 1000 or 1100 or 1151 or MATH 1153) (Min Grade 'C' or Transfer for All Listed Courses)

Minimum Credits: 3

Maximum Credits: 3

- [CS 1538 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1538)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1541 INTRODUCTION TO COMPUTER ARCHITECTURE

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

Examination of computer architecture and hardware system organization. Topics include: CPU organization, sequential and microprogrammed control, instruction set implementation, memory organizations, input/output structure, peripherals and computer communications.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: (CS 0447 or COE 0447) and (CS 0449 or COE 0449) ; (MIN GRADE 'C' or Transfer)

Minimum Credits: 3

Maximum Credits: 3

- [CS 1541 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1541)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1550 INTRODUCTION TO OPERATING SYSTEMS

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

An introduction to basic concepts of operating systems, common to most computer systems, which interfaces the machine with upper-level programs. This course will introduce processes as processing unit, process management, concurrency, communication, memory management and protection, and file systems.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: (CS 0447 or COE 0447 or COE 0147) and (CS 0449 or COE 0449) or (0456 and 1750); MIN GRADE 'C' or TRANSFER FOR ALL COURSES LISTED

Minimum Credits: 3

Maximum Credits: 3

- [CS 1550 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1550)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1555 DATABASE MANAGEMENT SYSTEMS

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

The objective of this course is to provide an in-depth knowledge of database systems design. Thus, the emphasis is on how to model ones own data and how to use available database management systems effectively. Towards this end, the relational and the object-relational models are discussed in great detail and object-oriented and other data models are also presented. Commercial database management systems are examined and students get practical experience through the use of such systems.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: CS 1501 (Min Grade 'C')

Minimum Credits: 3

Maximum Credits: 3

- [CS 1555 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1555)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1566 INTRODUCTION COMPUTER GRAPHICS

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

This course offers an in-depth exploration of fundamental concepts in 2d and 3d computer graphics. The bulk of the course is devoted to 3d modeling, geometric transformations, and 3d viewing and rendering.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: (CS 0449); (MIN GRADE 'C' or TRANSFER FOR ALL COURSES LISTED)

Minimum Credits: 3

Maximum Credits: 3

- [CS 1566 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1566)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1567 PROGRAMMING SYSTEM DESIGN ON A MOBILE ROBOT PLATFORM

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

Students will be introduced to a variety of programming techniques and paradigms, for implementing medium- to large scale software systems. System integration is done on a mobile robot platform rather than a traditional desktop system. However, this is not a course in robotics. It is a course about building systems in a real-world environment.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: CS (0441 and (0445 or COE 0445)) or (0406 and 0455) (MIN GRADE 'C' or Transfer), MIN GPA: 3.25

Course Attributes: University Honors Course

Minimum Credits: 3

Maximum Credits: 3

- [CS 1567 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1567)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1571 INTRODUCTION TO ARTIFICIAL INTELLIGENCE

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

This course will provide an introduction to the fundamental concepts and techniques underlying the construction of intelligent computer systems. Topics covered in the course include: problem solving and search, logic and knowledge representation, planning, reasoning and decision-making in the presence of uncertainty, and machine learning.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: (CS 1501 or COE 1501) and CS 1502 (Min Grade 'C' or Transfer for All Listed Courses)

Minimum Credits: 3

Maximum Credits: 3

- [CS 1571 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1571)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1613 QUANTUM COMPUTATION

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

This is a one-semester (gentle) introductory course on quantum computation. The course will explore the implications of using quantum mechanics, instead of classical mechanics, to model information and computing. Quantum computing is not about changing the physical substrate on which computation is done from classical to quantum, but rather changing the notion of computation itself. The change starts at the most basic level: the fundamental unit of computation is no longer the bit, but rather the quantum bit, or qubit. Placing computation on a quantum mechanical foundation led to the discovery of faster algorithms, novel cryptographic mechanisms, and improved communication protocols. The course will start with the basic building blocks of quantum information processing: quantum bits and quantum gates. The course will cover common elements of quantum computation and include discussion of concepts of computational complexity. We will also discuss known bounds on the power of classical, randomized, and quantum computation. Finally, the course will explore entanglement and robust quantum computation. We will extensively cover the elegant and important topic of quantum error correction, and techniques to achieve fault tolerance.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: Letter Grade

Course Requirements: PREQ: CS 1501 and CS 1502

Minimum Credits: 3

Maximum Credits: 3

- [CS 1613 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1613)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1621 STRUCTURE PROGRAMMING LANGUAGES

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

An analytical examination of modern high-level programming language structures; including design specification and implementation. Advanced forms of data types, expressions, and control primitives. Relationship of storage management techniques and language design.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: CS (0441 and 0445) or (0406 and 0455); (MIN GRADE 'C' or TRANSFER FOR ALL COURSES LISTED)

Minimum Credits: 3

Maximum Credits: 3

- [CS 1621 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1621)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1622 INTRODUCTION TO COMPILER DESIGN

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

This course will introduce the basic concepts of compiler design and implementation. Topics include lexical analysis, various types of parsers, intermediate and object code generation and code optimization. The material will be presented from an implementation point of view rather than a formal approach. The impact of language design on compilers will also be examined.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: CS 0441 and ((CS or COE 0447 or COE 0147) or (CS 0406 and 0456)); (MIN GRADE 'C' OR TRANSFER FOR ALL COURSES LISTED)

Minimum Credits: 3

Maximum Credits: 3

- [CS 1622 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1622)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1631 SOFTWARE DESIGN METHODOLOGY

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

Construction of large computerized systems proceeds through the stages of requirements analysis, specification, and implementation. This course deals with requirements analysis and specification, in particular, methodologies for improving the reliability of specifications (executable specifications and system phototypes).

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: (CS 0441 and (CS or COE 0445)) or (CS 0406 and 0455); (MIN GRADE 'C' OR TRANSFER FOR ALL COURSES LISTED)

Minimum Credits: 3

Maximum Credits: 3

- [CS 1631 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1631)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1632 SOFTWARE QUALITY ASSURANCE

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

This course provides students with a broad understanding of modern software testing and quality assurance. Although it will cover testing theory, the emphasis is on providing practical skills in software testing currently used in industry. To that end, it will cover: manual and automated tests, test-driven and behavior-driven development, performance testing, and understanding and developing a testing process.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: Pre-requisites: (CS 0445 or COE 0445 or CS 0455) and (CS 0449 or COE 0449) (Min Grade 'C' or Transfer for All Listed Courses)

Minimum Credits: 3

Maximum Credits: 3

- [CS 1632 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1632)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1635 INTERFACE DESIGN METHODOLOGY

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

This course will introduce concepts and common practices for building software for user interfaces. Concepts will connect across input, visual layout techniques, and software patterns for responsive user interaction with a focus on mobile platforms (web and native). Emergent interface concepts, such as voice, AR/VR, and IoT will also be explored while building upon the course's software foundation. This course is targeted for students who desire skills in front-end development, interface design and prototyping, and user experience engineering.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: CS 0445 (MIN GRADE 'C' or Transfer)

Minimum Credits: 3

Maximum Credits: 3

- [CS 1635 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1635)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1637 INTRODUCTION TO HUMAN-COMPUTER INTERACTION

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

The focus of the course is on the design of human-centered systems that people find usable, desirable, and useful. The course will introduce students to user-centered practices in Human Computer Interaction. The course will cover the theory and practical application of Human-Computer Interaction concepts and ideas. Students will gain knowledge on diverse methods and tools to understand, improve, and create technology that harmonizes with and improves human capabilities, goals, and social environments.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: CS 1501: Algorithm Implementation; MIN GRADE: C or Transfer

Course Attributes: Learning Sciences

Minimum Credits: 3

Maximum Credits: 3

- [CS 1637 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1637)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1640 BIOINFORMATICS SOFTWARE DESIGN

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

This course will develop software for bioinformatic applications.

Academic Career: Undergraduate

Course Component: Practicum

Grade Component: LG/SU3 Elective Basis

Course Requirements: PREQ: CS 1501 and BIOSC 1540 (Min Grade 'C' or Transfer); PLAN: Bioinformatics or Computational Biology

Course Attributes: Capstone Course

Minimum Credits: 3

Maximum Credits: 3

- [CS 1640 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1640)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1645 INTRODUCTION TO HIGH PERFORMANCE COMPUTING SYSTEMS

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

This course is an introduction to the architecture of and software techniques for parallel and high performance computing systems. The content includes fundamental aspects of vector processing, shared-memory, and distributed-memory systems. Specific applications in parallel processing paradigms will be covered.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: CS 0447 and 0449 and 1501; (MIN GRADE 'C' OR TRANSFER FOR ALL COURSES LISTED)

Minimum Credits: 3

Maximum Credits: 3

- [CS 1645 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1645)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1651 ADVANCED SYSTEMS SOFTWARE

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

To discuss in depth some advanced features of fundamental importance in the design of operating systems. The subjects discussed include interprocess communication, real-time scheduling, advanced file systems, security and protection mechanisms. The objective of the course is to provide an understanding of these advanced issues, as well as to bring awareness of the known solutions to these problems and to the limitations of these solutions.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: CS 1550 or 1312 or 1792; (MIN GRADE 'C' OR TRANSFER FOR ALL COURSES LISTED)

Minimum Credits: 3

Maximum Credits: 3

- [CS 1651 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1651)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1652 DATA COMMUNICATION AND COMPUTER NETWORKS

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

This course will include basic principles and topics of computer communications. An overview of interfaces that interconnect hardware and software components, describing the procedures and rules involved in the communication process and the software which controls computers communication. Discussion on network architectures, design principles, basic protocol suites, and the concept of internetworking. Proficiency in this course requires a foundation in intermediate Java programming, basic C programming, elementary data structures, as well as knowledge in multithreading and mutexes.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: (CS 0447 or COE 0447 or COE 0147) and (CS 0449 or COE 0449); (MIN GRADE 'C' OR TRANSFER FOR ALL COURSES LISTED)

Minimum Credits: 3

Maximum Credits: 3

- [CS 1652 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1652)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1653 APPLIED CRYPTOGRAPHY AND NETWORK SECURITY

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

This course will provide the necessary conceptual background and hands-on experience to understand the most common cryptographic algorithms and protocols and how to use them to secure computers networks and distributed applications. Topics include: cryptographic algorithms for data confidentiality, authentication, and integrity, user authentication methods (secure tokens and biometrics), internet security protocols, security in local area networks, firewalls, and intrusion detection systems.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: (CS 0449 or COE 0449) and (CS 1501 or COE 1501) or (CS 0458 or CS 1750); (MIN GRADE 'C' OR TRANSFER FOR ALL COURSES LISTED)

Minimum Credits: 3

Maximum Credits: 3

- [CS 1653 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1653)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1655 SECURE DATA MANAGEMENT AND WEB APPLICATIONS

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

The main objectives for this course are: (1) to study in more depth query optimization and security, (2) to study advanced topics; data mining, information retrieval, and web data management, and (3) to expose students to advanced data and information management technologies, while gaining hands-on experience. These include mobile data management, continuous queries and their applications in areas such as biomedical informatics and e-commerce.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: CS 0441 and (CS 0445 or COE 0445); (MIN GRADE 'C' OR TRANSFER FOR ALL COURSES LISTED)

Minimum Credits: 3

Maximum Credits: 3

- [CS 1655 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1655)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1656 INTRODUCTION TO DATA SCIENCE

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

This course aims to expose students to different data management, data manipulation, and data analysis techniques. The class will cover all the major data management paradigms (relational/SQL, XML/Xquery, RDF/SPARQL) including NOSQL and data stream processing approaches. Going beyond traditional data management techniques, the class will expose students to information retrieval, data mining, data warehousing, network analysis, and other data analysis topics. Time permitting, the class will include big data processing techniques, such as the map/reduce framework.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: CS 1501 or COE 1501 (MIN GRADE 'C' or Transfer For All Listed Coures)

Minimum Credits: 3

Maximum Credits: 3

- [CS 1656 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1656)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1657 PRIVACY IN THE ELECTRONIC SOCIETY

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

Privacy is an increasingly significant concern in our modern, connected society. We all share personal information on a daily basis with a wide range of organizations. Although at times such sharing can be intentional and beneficial for the user, other times information is shared against the user's will, used for purposes that the user did not expect, revealed to entities other than those approved by the user, or used to infer additional information that the user did not intend to reveal. In this course, students will learn to reason about what information is revealed through the use of computer systems. They will study several different scenarios in which information sharing is either unavoidable or to some extent desirable, and discuss the balance between the benefits and costs of sharing. Finally, students will learn about several privacy-enhancing technologies (PETs), and how these can be put to use by software developers to defend the privacy of their users.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: CS 0441 and CS 1501 with a minimum grade of C or TRANSFER

Minimum Credits: 3

Maximum Credits: 3

- [CS 1657 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1657)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1660 INTRODUCTION TO CLOUD COMPUTING

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

Cloud computing has emerged as a new paradigm for efficient and highly elastic delivery of computing services over the Internet to achieve economies of scale. The course will explore the concept of Cloud Computing, considering both its benefits and challenges. The course will also cover the basic design principles and architectures of Cloud Computing, including its usability and utility to deliver efficiently and flexibly infrastructure, platform, and software as a service. Topics include types of public, private and hybrid cloud computing services, data centers architecture and deployment, cloud computing programming models, virtualization and virtual networking and storage, and large-scale distributed processing framework to manage, process and store big data applications running in clustered systems. The course will also include hands-on projects focused on developing applications on a MapReduce and Hadoop cluster. Upon successfully completing the course of the course, students will gain an understanding of the goals, benefits, and models of cloud computing, and how storage, processing, and services are designed and managed in a virtualized environment. Through hands-on projects, students will demonstrate proficiency in deploying and evaluating cloud computing applications and services. They will be able to design and deploy data-centered applications and services, and efficiently use frameworks and tools for data analytics.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: CS 0449; MIN GRADE: C or Transfer

Minimum Credits: 3

Maximum Credits: 3

- [CS 1660 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1660)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1666 PRINCIPLES OF COMPUTER GAME DESIGN AND IMPLEMENTATION

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

The purpose of this course is to give an introduction and insight into designing and implementing video games. This course questions the nature, intent, and motivation of games and how to construct a compelling experience for users. It is a project-based course, with a final project being to make a game with a small team.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: Letter Grade

Course Requirements: PREQ: CS 1501 or COE 1501; (MIN GRADE 'C' or Transfer)

Minimum Credits: 3

Maximum Credits: 3

- [CS 1666 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1666)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1671 HUMAN LANGUAGE TECHNOLOGIES

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

This course provides an introduction to the field of natural language processing (NLP) - the creation of computer programs that can understand, generate, and learn languages used by humans. It will expose students to real-world applications such as speech recognition, information retrieval, dialogue agents, question answering systems, and machine translations by means of computational techniques including search algorithms, dynamic programming, hidden Markov models, probabilistic context free grammars, and related machine learning algorithms.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: CS 1501; (MIN GRADE 'C' OR TRANSFER)

Course Attributes: Learning Sciences

Minimum Credits: 3

Maximum Credits: 3

- [CS 1671 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1671)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1674 INTRODUCTION TO COMPUTER VISION

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

In this class, students will learn the basics of modern computer vision. The course will cover topics such as image filtering, edge detection, feature extraction, description and matching, grouping and clustering, object detection, activity recognition, and recognition with a human in the loop.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: CS 1501 (MIN GRADE 'C' OR TRANSFER)

Minimum Credits: 3

Maximum Credits: 3

- [CS 1674 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1674)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1675 INTRODUCTION TO MACHINE LEARNING

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

This introductory machine learning course will give an overview of many models and algorithms used in modern machine learning, including linear models, multi-layer neural networks, support vector machines, density estimation methods, bayesian belief networks, clustering, ensemble methods, and reinforcement learning. The course will give the student the basic ideas and intuition behind these methods, as well as, a more formal understanding of how and why they work. Through homework assignments students will have an opportunity to experiment with many machine learning techniques and apply them to various real-world datasets.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PREQ: CS 1501 or COE 1501 and (STAT 1000 or 1100 or 1151 or ENGR 0020) (Min Grade 'C' or Transfer for All Listed Courses)

Minimum Credits: 3

Maximum Credits: 3

- [CS 1675 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1675)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1678 INTRODUCTION TO DEEP LEARNING

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

This undergraduate course will cover the basics of modern deep neural networks. The first part of the course will introduce neural network architectures, activation functions, and operations. It will present different loss functions and describe how training is performed via backpropagation. In the second part, the course will describe specific types of neural networks, e.g. convolutional, recurrent, and graph networks, as well as their applications in computer vision and natural language processing. The course will also briefly discuss reinforcement learning and unsupervised learning, in the context of neural networks. In addition to attending lectures and completing bi-weekly homework assignments, students will also carry out and present a project.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: Pre-requisites: MATH 0220 and (MATH 0280 or MATH 1180) and CS 1501 with a minimum grade of C or TRANSFER.

Minimum Credits: 3

Maximum Credits: 3

- [CS 1678 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1678)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1679 INTRODUCTION TO REINFORCEMENT LEARNING

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

This undergraduate and graduate combined course will introduce the fundamentals of solving sequential decision-making problems using reinforcement learning. The first part of the course will build intuition for how agents learn through interaction, then formalize this using mathematical models of bandit and Markov decision problems. The second part will cover solution techniques for these problems, spanning both tabular methods and function approximation, including the use of neural networks. In addition to attending lectures, students will complete homework assignments involving both mathematical derivations and programming, and will be evaluated through exams. This course will make use of the Python programming language for coding-based assignments.

Academic Career: Undergraduate

Course Component: Lecture

Minimum Credits: 3

Maximum Credits: 3

- [CS 1679 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1679)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1684 BIAS AND ETHICAL IMPLICATIONS IN ARTIFICIAL INTELLIGENCE

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

Artificial intelligence holds tremendous promise to benefit nearly all aspects of society, including healthcare, food production, economy, education, security, the law, and even our personal activities. The development of AI is creating new opportunities to improve the lives of people around the world. At the same time, these intelligent models may incorporate existing biases or create new biases that can seriously harm society. At its worst, AI can exacerbate misguided old practices and aggravate past social harms with its unprecedented processing powers and the veneer of seemingly objectivity, as humans in various social factions are disparately impacted by the AI-aided decisions. Facing the ethical implications of AI, students need to be prepared with the critical intellectual capacities that allow them to understand and deal with these ethical challenges. These capacities comprise multi-disciplinary concepts ranging from statistical learning theories, model design, and ethical foundation, to psychological and cultural frameworks that are necessary for successfully navigating and evaluating responsible AI practices. Further, "ethical competence" will involve understanding various challenges surrounding AI, such as ethical regulation, fairness assessment, and interpretability of models. Note that this is a technical class. Our focus will be on designing, evaluating, and mitigating bias in machine learning models. You will have three programming assignments in Python.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Course Requirements: PRE: CS1501 and (MATH 1180 OR MATH 0206 OR MATH 0280 OR MATH 1080 OR MATH 1181 OR MATH 1185)

Minimum Credits: 3

Maximum Credits: 3

- [CS 1684 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1684)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1699 SPECIAL TOPICS IN COMPUTER SCIENCE

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

This is a special topics course that allows the computer science department to test run a course before deciding whether to permanently add it to our curriculum.

Academic Career: Undergraduate

Course Component: Lecture

Grade Component: LG/SNC Elective Basis

Minimum Credits: 3

Maximum Credits: 3

- [CS 1699 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1699)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1900 INTERNSHIP

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

This course places the student in an "on-the-job" setting in which he/she receives practical experience in a supervised training environment.

Academic Career: Undergraduate

Course Component: Internship

Grade Component: Satisfactory/No Credit

Course Attributes: Capstone Course

Minimum Credits: 1

Maximum Credits: 6

- [CS 1900 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1900)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1901 INTERNSHIP

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

This course places the student in an "on-the-job" setting in which they receive practical experience in a supervised training environment. This course does not satisfy the Computer Science capstone requirement.

Academic Career: Undergraduate

Course Component: Internship

Grade Component: Satisfactory/No Credit

Minimum Credits: 1

Maximum Credits: 3

- [CS 1901 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1901)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1906 COMPUTER SCIENCE COOPERATIVE PROGRAM (replacing ENGR 1093, effective January 1, 2020)

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

Academic Career: Undergraduate

Course Component: Independent Study

Grade Component: H/S/U Basis

Course Attributes: Capstone Course

Minimum Credits: 1

Maximum Credits: 1

- [CS 1906 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1906)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1950 DIRECTED RESEARCH: CAPSTONE

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

This course is designed to give students the opportunity to design a plan of study to be agreed upon by the student and a supervising faculty member. Before seeking consent to enroll in this course, Computer Science majors must have completed an introduction to systems software and advanced algorithm data structures. This course satisfies the Computer Science capstone requirement.

Academic Career: Undergraduate

Course Component: Directed Studies

Grade Component: LG/SNC Elective Basis

Course Attributes: Capstone Course

Minimum Credits: 3

Maximum Credits: 3

- [CS 1950 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1950)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1951 DIRECTED RESEARCH

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

This course is designed to give students the opportunity to design a plan of study to be agreed upon by the student and a supervising faculty member. This course does not satisfy the computer science capstone requirement.

Academic Career: Undergraduate

Course Component: Directed Studies

Grade Component: LG/SNC Elective Basis

Minimum Credits: 1

Maximum Credits: 3

- [CS 1951 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1951)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)

### CS 1980 TEAM PROJECT DESIGN AND IMPLEMENTATION

*SCI course listing. SCI listing only. Catalog comparison unavailable. Undated, checked on 2026-12-25.*

Students will choose a project from proposals provided by our faculty and industry partners. Teams will consist of 3 or 4 students and they will be supervised by a project mentor. This course satisfies the capstone requirement.

Academic Career: Undergraduate

Course Component: Practicum

Grade Component: Satisfactory/No Credit

Course Requirements: PLAN = CSCI-BS; PREQ: CS 0449 and CS 1501 (min grade 'C' or transfer for all courses listed)

Minimum Credits: 3

Maximum Credits: 3

- [CS 1980 on SCI courses (description and current sections)](https://courses.sci.pitt.edu/courses/view/CS-1980)
- [SCI class schedule (all current sections)](https://courses.sci.pitt.edu/)
