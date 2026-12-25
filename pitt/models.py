from typing import Literal
from urllib.parse import urlparse

from pydantic import BaseModel, ConfigDict, Field, field_validator


class Question(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")
    question: str = Field(min_length=1, max_length=500)


class Link(BaseModel):
    label: str
    url: str

    @field_validator("url")
    @classmethod
    def https_only(cls, value: str) -> str:
        url = urlparse(value)
        if url.scheme != "https" or not url.hostname:
            raise ValueError("Expected an absolute HTTPS link")
        return value


class Source(BaseModel):
    id: str
    title: str
    section: str
    text: str
    url: str
    checked: str
    period: str | None
    links: list[Link]

    @field_validator("url")
    @classmethod
    def pitt_only(cls, value: str) -> str:
        url = urlparse(value)
        if url.scheme != "https" or not (url.hostname or "").endswith(".pitt.edu"):
            raise ValueError("Only official Pitt sources may be indexed")
        return value


class Passage(Source):
    keywords: list[str]


class Claim(BaseModel):
    model_config = ConfigDict(extra="forbid")
    text: str
    source_ids: list[str]


class Generated(BaseModel):
    model_config = ConfigDict(extra="forbid")
    mode: Literal["answer", "partial", "conflict", "insufficient"]
    claims: list[Claim]


class Result(BaseModel):
    mode: Literal["answer", "partial", "conflict", "sources", "no_match"]
    claims: list[Claim] = Field(default_factory=list)
    sources: list[Source] = Field(default_factory=list)
    reason: Literal["unavailable", "limit", "invalid", "insufficient"] | None = None
