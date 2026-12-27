"""Flag passages that need a new human review. Never overwrite a reviewed policy."""

import json
import re
import sys
from collections import defaultdict
from pathlib import Path
from urllib.parse import urldefrag

import httpx
from bs4 import BeautifulSoup

if __name__ == "__main__" and not __package__:
    from common import USER_AGENT
else:
    from scripts.common import USER_AGENT

POLICIES = Path(__file__).resolve().parents[1] / "data" / "policies.json"


def compact(text: str) -> str:
    return re.sub(r"\s+", "", text)


def in_order(text: str, page: str) -> bool:
    """Whether every fragment of a stored passage is still on the page, in the stored order."""
    position = 0
    for part in map(compact, text.split("…")):
        found = page.find(part, position)
        if found < 0:
            return False
        position = found + len(part)
    return True


def main() -> int:
    pages = defaultdict(list)
    for source in json.loads(POLICIES.read_text()):
        pages[urldefrag(source["url"]).url].append(source)
    failures = 0
    with httpx.Client(
        headers={"User-Agent": USER_AGENT}, follow_redirects=True, timeout=15
    ) as client:
        for url, records in pages.items():
            if url.lower().endswith(".pdf") or "catalog.upp.pitt.edu" in url:
                print("Manual review:", url, [r["id"] for r in records])
                continue
            try:
                response = client.get(url)
                response.raise_for_status()
            except httpx.HTTPError as error:
                print("Unavailable:", url, error, file=sys.stderr)
                failures += 1
                continue
            page = compact(BeautifulSoup(response.text, "html.parser").get_text(" "))
            for record in records:
                if not in_order(record["text"], page):
                    print("Review:", record["id"], url)
                    failures += 1
    print(f"{len(pages)} pages, {failures} automatic checks require review.")
    return int(bool(failures))


if __name__ == "__main__":
    sys.exit(main())
