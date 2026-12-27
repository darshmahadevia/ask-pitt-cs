"""Wording shared by routing, search and the citation check."""

import re

import snowballstemmer

STEM = snowballstemmer.stemmer("english").stemWord
STOP = set(
    """
a about after am an and any are as at be before both by can class classes could course courses
did do does for from get got have help how i if in into is it me my need of on or please right should
so take that the there this to was what when where which who why will with would you your
id im ive many much whats whens
""".split()
)
# Known subjects only. "In 2027" also has the shape of a course code.
SUBJECTS = "cs|cmpinf|math|infsci|stat|coe|ece|cist|biosc|engr"
UNITS = (
    r"(?:credits?|units?|attempts?|rotations?|courses?|class(?:es)?|electives?|times?|days?"
    r"|weeks?|hours?|months?|years?|terms?|semesters?)"
)


def plain(text: str) -> str:
    """Models and copied pages put special spaces and hyphens inside codes like CS 1900."""
    return re.sub("[\u2010\u2011]", "-", re.sub("[\u00a0\u2009\u202f]", " ", text))
