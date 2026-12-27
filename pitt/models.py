from datetime import date
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class Question(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")
    question: str = Field(min_length=1, max_length=500)


class Link(BaseModel):
    label: str
    url: str = Field(pattern="^https://")


class Source(BaseModel):
    id: str
    title: str
    section: str
    text: str
    url: str
    checked: date
    period: str | None
    links: list[Link]


class Passage(Source):
    # Only official Pitt pages may support an answer.
    url: str = Field(pattern=r"^https://([\w-]+\.)+pitt\.edu/")
    keywords: list[str]


class Claim(BaseModel):
    model_config = ConfigDict(extra="forbid")
    text: str
    source_ids: list[str]


class Generated(BaseModel):
    model_config = ConfigDict(extra="forbid")
    # Models fill fields in order. The mode is a judgment about the claims, so it comes last.
    claims: list[Claim]
    mode: Literal["answer", "partial", "conflict"]


FallbackReason = Literal["unavailable", "limit", "invalid", "insufficient"]


class Result(BaseModel):
    mode: Literal["answer", "partial", "conflict", "sources", "no_match"]
    claims: list[Claim] = Field(default_factory=list)
    sources: list[Source] = Field(default_factory=list)
    reason: FallbackReason | None = None
