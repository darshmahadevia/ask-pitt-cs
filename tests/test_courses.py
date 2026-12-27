"""Offline tests for scripts/refresh_courses.py and the committed data/courses.json."""

import datetime as dt
import json
import re
from pathlib import Path

import pytest

from scripts import refresh_courses as rc
from scripts.check_policies import compact, in_order

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data" / "courses.json"
MARKDOWN = ROOT / "data" / "courses.md"

URL_1501 = f"{rc.INDEX_URL}/view/CS-1501"

# Trimmed copy of the SCI CS 1501 page structure as served on 2026-12-25.
PAGE_1501 = """<html><body><div id="main" class="col-sm-12" role="main">
<h1>CS 1501 ALGORITHMS AND DATA STRUCTURES 2</h1>
    <p><p>As the second in a two-course sequence on algorithms and data structures, this course
    covers a broad range of the most commonly used algorithms.</p></p>
<p>
            <span style="font-weight:bold">Academic Career:</span> Undergraduate<br>
            <span style="font-weight:bold">Course Component:</span> Lecture<br>
            <span style="font-weight:bold">Grade Component:</span> LG/SNC Elective Basis<br>
            <span style="font-weight:bold">Course Requirements:</span> PREQ: (CS 0441 or CS 0406) and ((CS 0445 or CS 0455 or COE 0445) or (CS 0245 and CS 0207)); (MIN GRADE 'C'  or Transfer FOR ALL COURSES LISTED)<br>
        <span style="font-weight:bold">Minimum Credits:</span> 3<br>
    <span style="font-weight:bold">Maximum Credits:</span> 3</p>
<h2>Current Sections</h2><div class='course CS' id='2274'><h3> Spring 2027</h3><div class="content">
<table class="table"><tbody><tr><td>26840&nbsp;(1010)</td><td>TuTh</td><td>9:30am-10:45am</td>
<td>IS 403</td><td>Sherif Khattab<br /></td><td>LEC</td></tr></tbody></table></div></div>
</div></body></html>"""

PAGE_TOPICS = """<html><body><div id="main">
<h1>CS 1699 SPECIAL TOPICS IN COMPUTER SCIENCE</h1>
<p>This is a special topics course.
<br><br><b>Spring 2026 topics: </b><br>CS 1699 (32717): Intro to Reinforcement Learning
<br><i>Instructor: Emma Jordan</i><br>Description: ...</p>
<p><span style="font-weight:bold">Academic Career:</span> Undergraduate<br>
<span style="font-weight:bold">Minimum Credits:</span> 3<br>
<span style="font-weight:bold">Maximum Credits:</span> 3</p>
<h2>Current Sections</h2>
</div></body></html>"""

PAGE_NO_DESCRIPTION = """<html><body><div id="main">
<h1>CS 1906 COMPUTER SCIENCE COOPERATIVE PROGRAM (replacing ENGR 1093, effective January 1, 2020)</h1>
<p><span style="font-weight:bold">Academic Career:</span> Undergraduate<br>
<span style="font-weight:bold">Course Attributes:</span> Capstone Course<br>
<span style="font-weight:bold">Minimum Credits:</span> 1<br>
<span style="font-weight:bold">Maximum Credits:</span> 1</p>
<h2>Current Sections</h2>
</div></body></html>"""

PAGE_GRAD = PAGE_1501.replace("CS 1501", "CS 1999").replace("Undergraduate", "Graduate")

INDEX = """<div id="main"><ul>
<li class="course"><a href="/courses/view/CMPINF-0401">CMPINF 0401 INTERMEDIATE PROGRAMMING</a></li>
<li class="course"><a href="/courses/view/CS-0445">CS 0445 ALGORITHMS AND DATA STRUCTURES 1</a></li>
<li class="course"><a href="/courses/view/CS-1501">CS 1501 ALGORITHMS AND DATA STRUCTURES 2</a></li>
<li class="course"><a href="/courses/view/CS-1501">CS 1501 duplicate</a></li>
<li class="course"><a href="/courses/view/CS-2001">CS 2001 GRADUATE</a></li>
<li class="course"><a href="/courses/view/CSX-1000">not CS</a></li>
</ul></div>"""


def test_parse_index_keeps_unique_undergraduate_cs_links():
    assert rc.parse_index(INDEX) == [
        "https://courses.sci.pitt.edu/courses/view/CS-0445",
        "https://courses.sci.pitt.edu/courses/view/CS-1501",
    ]


def test_parse_course_record_shape_and_verbatim_prerequisites():
    record = rc.parse_course(PAGE_1501, URL_1501, "2026-12-25")
    assert record["id"] == "cs-1501"
    assert record["title"] == "CS 1501 ALGORITHMS AND DATA STRUCTURES 2"
    assert record["url"] == URL_1501
    assert record["checked"] == "2026-12-25"
    assert record["period"] is None
    assert "SCI listing only. Catalog comparison unavailable." in record["section"]
    lines = record["text"].splitlines()
    assert lines[0].startswith("As the second in a two-course sequence")
    assert (
        "Course Requirements: PREQ: (CS 0441 or CS 0406) and ((CS 0445 or CS 0455 or COE 0445) "
        "or (CS 0245 and CS 0207)); (MIN GRADE 'C' or Transfer FOR ALL COURSES LISTED)"
    ) in lines
    assert lines[-2:] == ["Minimum Credits: 3", "Maximum Credits: 3"]
    assert {"cs 1501", "cs1501"} <= set(record["keywords"])
    assert any(
        "catalog" in link["url"] and "unavailable" in link["label"] for link in record["links"]
    )


def test_current_sections_are_excluded():
    text = rc.parse_course(PAGE_1501, URL_1501, "2026-12-25")["text"]
    for leaked in ("Current Sections", "Spring 2027", "9:30am", "IS 403", "Khattab", "26840"):
        assert leaked not in text


def test_term_topic_lists_are_dropped():
    record = rc.parse_course(PAGE_TOPICS, f"{rc.INDEX_URL}/view/CS-1699", "2026-12-25")
    assert record["text"].splitlines()[0] == "This is a special topics course."
    assert "Instructor" not in record["text"] and "32717" not in record["text"]


def test_missing_description_is_a_warning_not_a_failure():
    record = rc.parse_course(PAGE_NO_DESCRIPTION, f"{rc.INDEX_URL}/view/CS-1906", "2026-12-25")
    assert not rc.has_description(record)
    assert rc.validate(record) == []
    assert record["text"].splitlines()[0] == "Academic Career: Undergraduate"


def test_validate_flags_pages_without_credits():
    page = PAGE_1501.replace("Minimum Credits", "Minimum Units")
    assert "credits missing" in rc.validate(rc.parse_course(page, URL_1501, "2026-12-25"))


def test_graduate_courses_are_skipped(monkeypatch, tmp_path, capsys):
    index = INDEX.replace("CS-2001", "CS-1999").replace("CS-0445", "CS-1501")
    pages = {rc.INDEX_URL: index, URL_1501: PAGE_1501, URL_1501.replace("1501", "1999"): PAGE_GRAD}
    monkeypatch.setattr(rc, "fetch", lambda client, url: pages[url])
    assert rc.main(["--out-dir", str(tmp_path), "--delay", "0"]) == 0
    assert [r["id"] for r in json.loads((tmp_path / "courses.json").read_text())] == ["cs-1501"]
    assert "skip cs-1999" in capsys.readouterr().out


def test_an_unreadable_index_stops_the_refresh(monkeypatch, tmp_path, capsys):
    monkeypatch.setattr(rc, "fetch", lambda client, url: "<p>Sign in</p>")
    assert rc.main(["--out-dir", str(tmp_path), "--delay", "0"]) == 1
    assert "no course links" in capsys.readouterr().err
    assert not list(tmp_path.iterdir())


def test_short_code_keywords_normalize_leading_zero():
    assert rc.keywords_for("CS", "0445", "ALGORITHMS AND DATA STRUCTURES 1")[:4] == [
        "cs 0445",
        "cs0445",
        "cs 445",
        "cs445",
    ]


def test_bad_heading_raises():
    with pytest.raises(ValueError):
        rc.parse_course(PAGE_1501.replace("CS 1501 ", ""), URL_1501, "2026-12-25")


def test_summarize_changes_ignores_date_only_changes():
    old = [rc.parse_course(PAGE_1501, URL_1501, "2026-09-01")]
    new = [rc.parse_course(PAGE_1501, URL_1501, "2026-12-25")]
    assert rc.summarize_changes(old, new) == []
    new[0]["text"] += "\nchanged"
    assert rc.summarize_changes(old, new) == ["changed cs-1501"]


RECORD_KEYS = {"id", "title", "section", "text", "url", "checked", "period", "links", "keywords"}


@pytest.fixture(scope="module")
def records() -> list[dict]:
    return json.loads(DATA.read_text())


def test_records_match_schema(records):
    assert len(records) >= 50
    ids = [r["id"] for r in records]
    assert len(ids) == len(set(ids)) and ids == sorted(ids)
    for r in records:
        assert set(r) == RECORD_KEYS, r["id"]
        assert re.fullmatch(r"cs-\d{4}", r["id"])
        code = r["id"].upper().replace("-", " ")
        assert r["title"].startswith(code + " ")
        assert r["url"] == f"https://courses.sci.pitt.edu/courses/view/{r['id'].upper()}"
        assert int(r["id"][3:]) < 2000
        dt.date.fromisoformat(r["checked"])
        assert all(isinstance(k, str) and k for k in r["keywords"])
        assert r["links"] and all(set(link) == {"label", "url"} for link in r["links"])
        assert all(link["url"].startswith("https://") for link in r["links"])


def test_records_label_sci_only_coverage(records):
    for r in records:
        assert "SCI listing only. Catalog comparison unavailable." in r["section"], r["id"]
        assert r["period"] is None


def test_records_are_undergraduate_with_credits_and_no_sections(records):
    sections = re.compile(r"\d{1,2}:\d{2}\s*[ap]m|Current Sections|Instructor|Class No", re.I)
    for r in records:
        assert "Academic Career: Undergraduate" in r["text"], r["id"]
        assert re.search(r"^Minimum Credits: \d+$", r["text"], re.M), r["id"]
        assert not sections.search(r["text"]), r["id"]
        assert all(link["url"] != r["url"] for link in r["links"])


def test_cs_1501_prerequisites_as_published_by_sci(records):
    cs1501 = next(r for r in records if r["id"] == "cs-1501")
    assert cs1501["title"] == "CS 1501 ALGORITHMS AND DATA STRUCTURES 2"
    assert (
        "Course Requirements: PREQ: (CS 0441 or CS 0406) and ((CS 0445 or CS 0455 or COE 0445) "
        "or (CS 0245 and CS 0207)); (MIN GRADE 'C' or Transfer FOR ALL COURSES LISTED)"
    ) in cs1501["text"]
    # The SCI listing does not mention MATH 0480; the catalog could not be verified.
    assert "MATH 0480" not in cs1501["text"]
    catalog = [link for link in cs1501["links"] if "catalog.upp.pitt.edu" in link["url"]]
    # The unverified link covers one catalog year, so a later refresh drops it.
    assert len(catalog) == (cs1501["checked"] < "2027-08-01")
    assert all("unavailable" in link["label"] for link in catalog)


def test_markdown_matches_json(records):
    md = MARKDOWN.read_text()
    assert md == rc.render_markdown(records, records[0]["checked"])
    assert "SCI listing only. Catalog comparison unavailable." in md


def test_nested_field_values_do_not_swallow_the_rule():
    page = PAGE_1501.replace(
        "PREQ: (CS 0441 or CS 0406)", "<span>PREQ:</span> <span>(CS 0441 <b>or</b> CS 0406)</span>"
    )
    record = rc.parse_course(page, URL_1501, "2026-12-25")
    assert record["text"] == rc.parse_course(PAGE_1501, URL_1501, "2026-12-25")["text"]
    assert not rc.validate(record)


def test_unverified_catalog_is_not_carried_into_next_year():
    assert len(rc.parse_course(PAGE_1501, URL_1501, "2027-09-01")["links"]) == 1


@pytest.mark.parametrize(
    ("page", "message"),
    [
        (PAGE_1501.replace("Academic Career:", "Career:"), "Academic Career"),
        (PAGE_1501.replace("Undergraduate", "Unknown"), "Academic Career"),
        (PAGE_1501.replace("CS 1501", "CS 1502"), "heading"),
        (PAGE_1501.replace("Maximum Credits:", "Minimum Credits:"), "duplicate field"),
        (PAGE_1501.replace("Maximum Credits:", "Units:"), "credits missing"),
        (PAGE_1501.replace("Grade Component:", "Grading:"), "lost Grade Component"),
        (PAGE_1501.replace("Credits:</span> 3", "Credits:</span> several"), "invalid credit"),
        (re.sub(r"PREQ: .*?<br>", "PREQ:<br>", PAGE_1501), "incomplete Course Requirements"),
        (PAGE_1501.replace(" or COE 0445", ""), "review changed requirements"),
        (PAGE_1501.replace("LISTED)", "LISTED) and CS 1502"), "review changed requirements"),
        (PAGE_1501.replace("Credits:</span> 3", "Credits:</span> 4"), "review changed credits"),
    ],
)
def test_invalid_refresh_preserves_both_outputs(monkeypatch, tmp_path, capsys, page, message):
    original = rc.without(rc.parse_course(PAGE_1501, URL_1501, "2026-12-25"), "_fields")
    outputs = {"courses.json": json.dumps([original]), "courses.md": "unchanged"}
    for file, text in outputs.items():
        (tmp_path / file).write_text(text)
    index = '<a href="/courses/view/CS-1501">course</a>'
    monkeypatch.setattr(rc, "fetch", lambda client, url: index if url == rc.INDEX_URL else page)
    assert rc.main(["--out-dir", str(tmp_path), "--delay", "0"]) == 1
    assert message in capsys.readouterr().err
    for file, text in outputs.items():
        assert (tmp_path / file).read_text() == text


def test_a_first_rule_needs_review():
    with_rule = rc.parse_course(PAGE_1501, URL_1501, "2026-12-25")
    text = re.sub(r"Course Requirements: .+\n", "", with_rule["text"])
    assert "new requirements" in rc.losses([with_rule | {"text": text}], [with_rule])[0]


@pytest.mark.parametrize(
    ("page", "kept"),
    [("first middle second", True), ("second first", False), ("first only", False)],
)
def test_policy_fragments_must_keep_their_order(page, kept):
    assert in_order("first … second", compact(page)) is kept


def test_smaller_index_and_duplicate_records_fail(monkeypatch, tmp_path, capsys):
    old = tmp_path / "courses.json"
    before = json.dumps([{"id": "cs-0445"}])
    old.write_text(before)
    monkeypatch.setattr(rc, "fetch", lambda client, url: PAGE_1501)
    monkeypatch.setattr(rc, "parse_index", lambda html: [URL_1501, URL_1501])
    assert rc.main(["--out-dir", str(tmp_path), "--delay", "0"]) == 1
    errors = capsys.readouterr().err
    assert "cs-0445: missing" in errors and "duplicate course IDs" in errors
    assert old.read_text() == before and not (tmp_path / "courses.md").exists()
