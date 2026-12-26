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
                if any(compact(part) not in page for part in record["text"].split("…")):
                    print("Review:", record["id"], url)
                    failures += 1
    print(f"{len(pages)} pages, {failures} automatic checks require review.")
    return int(bool(failures))


if __name__ == "__main__":
    sys.exit(main())
