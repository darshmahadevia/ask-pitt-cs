"""Refresh SCI undergraduate CS course descriptions into data/courses.json and data/courses.md.

Source: the public SCI course listing at https://courses.sci.pitt.edu/courses.
Only descriptions, requirement clauses and credits are kept. "Current Sections"
(times, rooms, instructors) change often and are excluded; each record links to
its SCI page for live sections instead.

Usage (from the repository root):

    python scripts/refresh_courses.py                 # fetch, validate, write
    python scripts/refresh_courses.py --dry-run       # fetch and report only

The site has no robots.txt (404 at last check), so requests are sequential with
a delay between them. The Pitt catalog (catalog.upp.pitt.edu) is not fetched: it
answers scripted requests with an empty AWS WAF challenge and asks for a
120-second crawl delay, so catalog comparison is labeled unavailable.
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import sys
import time
from pathlib import Path

import httpx
from bs4 import BeautifulSoup, Tag

BASE_URL = "https://courses.sci.pitt.edu"
INDEX_URL = f"{BASE_URL}/courses"
SCHEDULE_URL = f"{BASE_URL}/"
USER_AGENT = "ask-pitt-cs-course-refresh/0.1 (unofficial student project)"
SUBJECT = "CS"
UNDERGRAD_MAX = 2000  # SCI numbers undergraduate CS courses below 2000.

SECTION = "SCI course listing"
PERIOD_TEMPLATE = "Undated, checked on {checked}"
NO_CATALOG = "SCI listing only. Catalog comparison unavailable."

# Courses whose Pitt catalog entry is linked for students. The entry could not be
# verified without bypassing a bot challenge, so it is never quoted or compared.
CATALOG_LINKS = {
    "cs-1501": {
        "label": "Pitt 2026-27 catalog entry (not verified; comparison unavailable)",
        "url": "https://catalog.upp.pitt.edu/preview_course_nopop.php?catoid=241&coid=1382246",
    },
}

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_OUT = ROOT / "data"

TERM_TOPICS = re.compile(r"\b(?:Spring|Summer|Fall)\s+\d{4}\s+topics\s*:", re.IGNORECASE)

_STOPWORDS = {"and", "of", "the", "to", "for", "in", "a", "an", "on", "with", "&"}


def clean(text: str) -> str:
    """Collapse whitespace (including non-breaking spaces) without changing wording."""
    return re.sub(r"\s+", " ", text.replace("\xa0", " ")).strip()


def parse_index(html: str, subject: str = SUBJECT, max_number: int = UNDERGRAD_MAX) -> list[str]:
    """Return absolute course-page URLs for `subject` courses numbered below `max_number`."""
    soup = BeautifulSoup(html, "html.parser")
    pattern = re.compile(rf"^/courses/view/{re.escape(subject)}-(\d{{4}})$")
    urls: list[str] = []
    for a in soup.select("a[href]"):
        match = pattern.match(a["href"])
        if match and int(match.group(1)) < max_number:
            url = BASE_URL + a["href"]
            if url not in urls:
                urls.append(url)
    return urls


def course_code(heading: str) -> tuple[str, str, str]:
    """Split 'CS 1501 ALGORITHMS ...' into ('CS', '1501', 'ALGORITHMS ...')."""
    match = re.match(r"^([A-Z]+)\s+(\d{4})\s+(.*)$", clean(heading))
    if not match:
        raise ValueError(f"unexpected course heading: {heading!r}")
    return match.group(1), match.group(2), match.group(3)


def keywords_for(subject: str, number: str, name: str) -> list[str]:
    short = number.lstrip("0") or "0"
    codes = [
        f"{subject} {number}",
        f"{subject}{number}",
        f"{subject} {short}",
        f"{subject}{short}",
    ]
    words = [w for w in re.findall(r"[a-z0-9]+", name.lower()) if w not in _STOPWORDS]
    out: list[str] = []
    for item in [c.lower() for c in codes] + words:
        if item not in out:
            out.append(item)
    return out


def parse_course(html: str, url: str, checked: str) -> dict:
    """Parse one SCI course page into a record. Everything from 'Current Sections' on is ignored."""
    soup = BeautifulSoup(html, "html.parser")
    main = soup.find(id="main")
    if not isinstance(main, Tag):
        raise ValueError(f"{url}: no #main element")
    h1 = main.find("h1")
    if not isinstance(h1, Tag):
        raise ValueError(f"{url}: no course heading")
    subject, number, name = course_code(h1.get_text())

    # Collect top-level content between the heading and the "Current Sections" heading.
    blocks: list[Tag] = []
    for sib in h1.find_next_siblings():
        if sib.name in {"h2", "h3"} or sib.find(["h2", "table"]):
            break
        blocks.append(sib)

    fields: dict[str, str] = {}
    description: list[str] = []
    for block in blocks:
        labels = block.find_all("span", string=re.compile(r":\s*$"))
        if labels:
            for span in labels:
                label = clean(span.get_text()).rstrip(":")
                parts: list[str] = []
                for node in span.next_siblings:
                    if isinstance(node, Tag) and (node.name == "br" or node.name == "span"):
                        break
                    parts.append(node.get_text() if isinstance(node, Tag) else str(node))
                fields[label] = clean("".join(parts))
        else:
            text = clean(block.get_text(" "))
            # Drop term-specific topic lists (e.g. CS 1699 "Spring 2026 topics:"), which
            # carry class numbers and instructors like the excluded section tables.
            text = TERM_TOPICS.split(text, maxsplit=1)[0].strip()
            if text and text not in description:
                description.append(text)

    # Fields keep the page's order and wording; only whitespace is normalized.
    text = "\n".join([*description, *(f"{k}: {v}" for k, v in fields.items() if v)])

    record_id = f"{subject.lower()}-{number}"
    links = [
        {"label": f"{subject} {number} on SCI courses (description and current sections)", "url": url},
        {"label": "SCI class schedule (all current sections)", "url": SCHEDULE_URL},
    ]
    if record_id in CATALOG_LINKS:
        links.append(dict(CATALOG_LINKS[record_id]))

    return {
        "id": record_id,
        "title": f"{subject} {number} {name}",
        "section": f"{SECTION}. {NO_CATALOG}",
        "text": text,
        "url": url,
        "checked": checked,
        "period": PERIOD_TEMPLATE.format(checked=checked),
        "links": links,
        "keywords": keywords_for(subject, number, name),
        "_career": fields.get("Academic Career", ""),
        "_has_description": bool(description),
    }


def validate(record: dict) -> list[str]:
    """Return blocking problems. A missing description alone is reported as a warning."""
    problems = []
    if not record["text"].strip():
        problems.append("empty text")
    if "Minimum Credits:" not in record["text"]:
        problems.append("credits missing")
    return problems


def render_markdown(records: list[dict], checked: str) -> str:
    out = [
        "# SCI undergraduate CS course descriptions",
        "",
        f"Source: [SCI course descriptions]({INDEX_URL}). Checked {checked}. "
        f"{len(records)} undergraduate CS courses.",
        "",
        f"**Coverage:** {NO_CATALOG} Descriptions are undated on the SCI site. "
        "Current sections (times, rooms, instructors) and term-specific topic lists are "
        "excluded; follow each course link or the "
        f"[SCI class schedule]({SCHEDULE_URL}) for live sections.",
        "",
        "## Refreshing",
        "",
        "Generated from `data/courses.json`; do not edit by hand. From the repository root:",
        "",
        "```sh",
        "python scripts/refresh_courses.py --dry-run   # fetch, validate, print added/removed/changed ids",
        "python scripts/refresh_courses.py             # same, then rewrite data/courses.json and data/courses.md",
        "python -m pytest tests/test_courses.py        # offline checks of the parser and committed data",
        "```",
        "",
        "The command makes one request for the index plus one per CS course numbered below 2000, "
        "sequentially with a 1.5 s delay (`--delay`). It keeps only pages whose Academic Career is "
        "Undergraduate. Any failed or empty download, or a page without credits, exits with status 1 "
        "and writes nothing. Courses without a description are kept with a warning. Review the "
        "printed changes and `git diff data/` before committing. `--checked YYYY-MM-DD` sets the "
        "date stamp (default today).",
        "",
        "## Courses",
        "",
    ]
    for r in records:
        out += [f"### {r['title']}", "", f"*{r['section']} {r['period']}.*", ""]
        for line in r["text"].splitlines():
            out += [line, ""]
        out += [f"- [{link['label']}]({link['url']})" for link in r["links"]]
        out += [""]
    return "\n".join(out)


def public(record: dict) -> dict:
    return {k: v for k, v in record.items() if not k.startswith("_")}


def summarize_changes(old: list[dict], new: list[dict]) -> list[str]:
    before = {r["id"]: r for r in old}
    after = {r["id"]: r for r in new}
    notes = [f"added {i}" for i in sorted(after.keys() - before.keys())]
    notes += [f"removed {i}" for i in sorted(before.keys() - after.keys())]
    notes += [
        f"changed {i}"
        for i in sorted(after.keys() & before.keys())
        if {k: v for k, v in after[i].items() if k not in {"checked", "period"}}
        != {k: v for k, v in before[i].items() if k not in {"checked", "period"}}
    ]
    return notes


def fetch(client: httpx.Client, url: str) -> str:
    response = client.get(url)
    response.raise_for_status()
    if not response.text.strip():
        raise ValueError(f"{url}: empty response")
    return response.text


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--out-dir", type=Path, default=DEFAULT_OUT)
    parser.add_argument("--delay", type=float, default=1.5, help="seconds between requests")
    parser.add_argument("--checked", default=dt.date.today().isoformat(), help="YYYY-MM-DD")
    parser.add_argument("--dry-run", action="store_true", help="fetch and report without writing")
    args = parser.parse_args(argv)
    dt.date.fromisoformat(args.checked)

    failures: list[str] = []
    records: list[dict] = []
    with httpx.Client(headers={"User-Agent": USER_AGENT}, timeout=30, follow_redirects=True) as client:
        urls = parse_index(fetch(client, INDEX_URL))
        print(f"index: {len(urls)} {SUBJECT} course pages below {UNDERGRAD_MAX}")
        for url in urls:
            time.sleep(args.delay)
            try:
                record = parse_course(fetch(client, url), url, args.checked)
            except (httpx.HTTPError, ValueError) as exc:
                failures.append(f"{url}: {exc}")
                continue
            if record["_career"] != "Undergraduate":
                print(f"skip {record['id']}: Academic Career {record['_career']!r}")
                continue
            if not record["_has_description"]:
                print(f"warning {record['id']}: no description on the SCI page")
            problems = validate(record)
            if problems:
                failures.append(f"{url}: {', '.join(problems)}")
            records.append(record)

    records.sort(key=lambda r: r["id"])
    out_json = args.out_dir / "courses.json"
    old = json.loads(out_json.read_text()) if out_json.exists() else []
    new = [public(r) for r in records]
    for note in summarize_changes(old, new) or ["no content changes"]:
        print(note)
    print(f"records: {len(new)}, failures: {len(failures)}")
    for failure in failures:
        print(f"FAILED {failure}", file=sys.stderr)
    if failures or not new:
        print("not writing: fix failures first", file=sys.stderr)
        return 1
    if args.dry_run:
        return 0
    args.out_dir.mkdir(parents=True, exist_ok=True)
    out_json.write_text(json.dumps(new, indent=2, ensure_ascii=False) + "\n")
    (args.out_dir / "courses.md").write_text(render_markdown(new, args.checked))
    print(f"wrote {out_json} and {args.out_dir / 'courses.md'}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
