"""Ask the graded questions through the site's own code, one model at a time.

    GROQ_API_KEY=... python -m evaluation.graded_run openai/gpt-oss-120b graded-questions.json after

The last part names the run, so a run after a change doesn't touch the first one. A model without
a "/" in its name runs on this computer through Ollama, with no daily limit:

    python -m evaluation.graded_run qwen3.5:4b-q4_K_M new-questions.json after-new

Groq's free quota covers about 100 requests a day per model and is shared with the live site. The
run saves after every question, slows down when the day's quota is gone and continues from
where it stopped. Questions go in a fixed random order, so an unfinished run is still a fair sample.
"""

import asyncio
import json
import os
import random
import sys
from pathlib import Path

import httpx

import pitt.answer
from evaluation.coverage import SNAPSHOT
from pitt.search import get_index

HERE = Path(__file__).parent
PAUSE = 12  # Seconds. Most answers use under 1,600 of the 8,000 tokens allowed each minute.
LOCAL = "http://localhost:11434/v1/chat/completions"
LONGEST_WAIT = 1500  # Seconds. A used-up day frees one request about every 14 minutes.


class Recorder(httpx.AsyncClient):
    """Keeps what the model said, including answers the citation check rejects."""

    last: httpx.Response | None = None

    async def post(self, *args, **kwargs):
        Recorder.last = await super().post(*args, **kwargs)
        return Recorder.last


class LocalRecorder(Recorder):
    """The same request, sent to Ollama without hidden reasoning and with time to answer."""

    def __init__(self, **kwargs):
        super().__init__(**{**kwargs, "timeout": 300})

    async def post(self, url, *, json, **kwargs):
        return await super().post(
            url, json={**json, "reasoning_effort": "none", "seed": 1}, **kwargs
        )


def record(question: dict, hits: list, result) -> dict:
    row = {
        "id": question["id"],
        "question": question["question"],
        "found": [p.id for p in hits],
        "sent": [p.id for p in pitt.answer.within_budget(question["question"], hits)],
        "answered_by": "site",
        "mode": result.mode,
        "reason": result.reason,
        "claims": [c.model_dump() for c in result.claims],
        "cited": [s.id for s in result.sources],
    }
    if Recorder.last is not None:
        body = Recorder.last.json()
        row["answered_by"] = "model"
        row["tokens"] = body["usage"]["total_tokens"]
        row["seconds"] = round(Recorder.last.elapsed.total_seconds(), 1)
        if result.reason == "invalid":
            row["rejected"] = body["choices"][0]["message"]["content"]
    return row


async def run(model: str, source: str = "graded-questions.json", name: str = "graded") -> None:
    pitt.answer.MODELS = (model,)
    # Runs on different days have to see the same calendar to be compared.
    pitt.answer.today = lambda: SNAPSHOT
    local = "/" not in model
    pitt.answer.httpx.AsyncClient = LocalRecorder if local else Recorder
    if local:
        pitt.answer.URL = LOCAL
        pitt.answer.ATTEMPT_SECONDS = 300
    path = HERE / f"{name}-{model.rsplit('/', 1)[-1]}.json"
    rows = json.loads(path.read_text()) if path.exists() else []
    done = {row["id"] for row in rows}
    questions = json.loads((HERE / source).read_text())
    random.Random(100).shuffle(questions)
    waiting = [q for q in questions if q["id"] not in done]
    while waiting:
        question = waiting[0]
        Recorder.last = None
        hits = get_index().search(question["question"], as_of=SNAPSHOT)
        result = await pitt.answer.answer(question["question"], hits)
        if result.reason in ("limit", "unavailable"):
            status = Recorder.last.status_code if Recorder.last is not None else None
            wait = float(Recorder.last.headers.get("retry-after", 60)) if status else 60
            print(question["id"], "waits", status, wait, flush=True)
            if status != 429 or wait > LONGEST_WAIT:
                break
            await asyncio.sleep(wait + 1)
            continue
        waiting.pop(0)
        rows.append(record(question, hits, result))
        path.write_text(json.dumps(rows, indent=1, ensure_ascii=False) + "\n")
        print(len(rows), question["id"], result.mode, result.reason, flush=True)
        if Recorder.last is not None and not local:
            await asyncio.sleep(PAUSE)
    print(f"{len(rows)} asked, {len(waiting)} left", flush=True)


if __name__ == "__main__":
    if "/" not in sys.argv[1]:
        os.environ["GROQ_API_KEY"] = "local"
    if not os.getenv("GROQ_API_KEY"):
        raise SystemExit("Set GROQ_API_KEY first.")
    asyncio.run(run(*sys.argv[1:4]))
