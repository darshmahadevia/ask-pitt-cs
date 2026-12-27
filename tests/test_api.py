import asyncio

import httpx
import pytest

from api.ask import app
from pitt.models import Link


def post(body):
    async def request():
        async with httpx.AsyncClient(
            transport=httpx.ASGITransport(app=app), base_url="http://test"
        ) as client:
            return await client.post("/api/ask", json=body)

    return asyncio.run(request())


@pytest.mark.parametrize(
    "body",
    [
        {},
        {"question": "   "},
        {"question": "x" * 501},
        {"question": "hello", "history": ["sensitive"]},
        {"question": 12},
    ],
)
def test_invalid_input_not_reflected(body):
    r = post(body)
    assert r.status_code == 422
    assert "sensitive" not in r.text
    assert r.headers["cache-control"] == "no-store"


def test_no_key_returns_sources_without_search_metadata(monkeypatch):
    monkeypatch.delenv("GROQ_API_KEY", raising=False)
    r = post({"question": "What does cs445 cover?"})
    assert r.status_code == 200
    assert r.headers["cache-control"] == "no-store"
    result = r.json()
    assert result["mode"] == "sources"
    assert result["sources"][0]["id"] == "cs-0445"
    assert "keywords" not in result["sources"][0]
    assert not result["claims"]


def test_live_seats_are_out_of_scope():
    result = post({"question": "Are there seats in CS 1501 right now?"}).json()
    assert result["mode"] == "no_match"
    assert result["sources"][0]["url"] == "https://courses.sci.pitt.edu/"


def test_eligibility_preserves_all_published_alternatives(monkeypatch):
    monkeypatch.delenv("GROQ_API_KEY", raising=False)
    result = post(
        {"question": "I received a C in CS 0445. Do I meet CS 1501 prerequisites?"}
    ).json()
    assert result["mode"] == "sources" and not result["claims"]
    listing = next(s for s in result["sources"] if s["id"] == "cs-1501")
    assert "CS 0245 and CS 0207" in listing["text"]
    assert "Transfer" in listing["text"]


@pytest.mark.parametrize(
    "url", ["https://", "https://bad host", "https://x:bad/", "https://user@www.pitt.edu/"]
)
def test_invalid_links_are_rejected(url):
    with pytest.raises(ValueError):
        Link(label="site", url=url)
