"""Pass a browser request through FastAPI in-process with no external network."""

import asyncio
import json
import os
import sys
from unittest.mock import patch

import httpx

from api.ask import app


async def main():
    payload = json.load(sys.stdin)
    os.environ.pop("GROQ_API_KEY", None)
    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=app), base_url="http://test"
    ) as client:
        if len(sys.argv) > 1:
            os.environ["GROQ_API_KEY"] = "offline-fixture"
            claim = {
                "text": "The withdrawal deadline for Spring 2027 is March 19, 2027.",
                "source_ids": ["calendar-spring-2027-monitored-withdrawal"],
            }
            content = json.dumps({"mode": "partial", "claims": [claim]})
            response = httpx.Response(
                200,
                request=httpx.Request("POST", "https://test.invalid"),
                json={"choices": [{"message": {"content": content}}]},
            )
            with patch.object(httpx.AsyncClient, "post", return_value=response):
                result = await client.request("POST", "/api/ask", json=payload)
        else:
            result = await client.post("/api/ask", json=payload)
        result.raise_for_status()
        print(result.text)


if __name__ == "__main__":
    asyncio.run(main())
