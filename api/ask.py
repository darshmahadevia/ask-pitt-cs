from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from pitt.answer import answer
from pitt.models import Question, Result
from pitt.search import get_index

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)


@app.middleware("http")
async def private_response(request, call_next):
    response = await call_next(request)
    response.headers["Cache-Control"] = "no-store"
    return response


@app.exception_handler(RequestValidationError)
async def invalid_question(request, exc):
    return JSONResponse(
        status_code=422, content={"detail": "Enter a question of 1–500 characters."}
    )


@app.post("/api/ask")
async def ask(body: Question) -> Result:
    return await answer(body.question, get_index().search(body.question))
