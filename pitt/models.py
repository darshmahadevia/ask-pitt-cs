from typing import Literal
from urllib.parse import urlparse

from pydantic import BaseModel, ConfigDict, Field, field_validator

STUDENT_SITE = "pittcs.wiki"


class Question(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")
    question: str = Field(min_length=1, max_length=500)


def https_host(value: str) -> str:
    url = urlparse(value)
    if (
        url.scheme != "https"
        or not url.hostname
        or url.username is not None
        or url.password is not None
        or url.port == 0
        or "\\" in value
        or any(c.isspace() for c in value)
    ):
        raise ValueError("Expected an absolute HTTPS link")
    return url.hostname


class Link(BaseModel):
    label: str
    url: str

    @field_validator("url")
    @classmethod
    def https_only(cls, value: str) -> str:
        https_host(value)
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
    def known_site(cls, value: str) -> str:
        host = https_host(value)
        if not (host.endswith(".pitt.edu") or host == STUDENT_SITE):
            raise ValueError("Only official Pitt sources and the student wiki may be shown")
        return value


class Passage(Source):
    keywords: list[str]

    @field_validator("url")
    @classmethod
    def pitt_only(cls, value: str) -> str:
        if not (urlparse(value).hostname or "").endswith(".pitt.edu"):
            raise ValueError("Only official Pitt sources may be indexed")
        return value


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
