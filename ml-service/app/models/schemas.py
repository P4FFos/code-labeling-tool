from pydantic import BaseModel, BeforeValidator, AfterValidator, Field, model_validator
from typing import Annotated

def validate_start_line(value: int) -> int:
    if not isinstance(value, int):
        raise ValueError("startLine must be an integer")
    if value < 1:
        raise ValueError("startLine must be >= 1")
    return value

def validate_end_line(value: int) -> int:
    if not isinstance(value, int):
        raise ValueError("endLine must be an integer")
    if value < 1:
        raise ValueError("endLine must be >= 1")
    return value

def range_order(start: int, end: int):
    if start > end:
        raise ValueError("startLine must be less than or equal to endLine")

def context_array(value: list[str]) -> list[str]:
    if not isinstance(value, list):
        raise ValueError("context must be a list")
    if not all(isinstance(item, str) for item in value):
        raise ValueError("all context items must be strings")
    return value

def context_not_empty(value: list[str]) -> list[str]:
    if not value:
        raise ValueError("context must contain at least one non-empty keyword")
    return value

class Label(BaseModel):
    content: str
    description: str

    @model_validator(mode="after")
    def label_must_not_be_blank(self):
        if not self.content.strip():
            raise ValueError(f"label title is empty")
        return self

class Segment(BaseModel):
    id: str
    startLine: Annotated[int, BeforeValidator(validate_start_line)]
    endLine: Annotated[int, BeforeValidator(validate_end_line)]
    content: str

    @model_validator(mode="after")
    def content_must_not_be_blank(self):
        if not self.content.strip():
            raise ValueError(f"segment '{self.segment_range}' is empty")
        return self

class ResponseSegment(BaseModel):
    startLine: Annotated[int, BeforeValidator(validate_start_line)]
    endLine: Annotated[int, BeforeValidator(validate_end_line)]
    label: Label

    @model_validator(mode="after")
    def label_must_not_be_blank(self):
        if not self.label.content.strip():
            raise ValueError(   f"label for segment '{self.startLine}-{self.endLine}' is empty")
        return self

class LabelRequest(BaseModel):
    filename: str
    context: Annotated[list[str], BeforeValidator(context_array), AfterValidator(context_not_empty)]
    segments: list[Segment] = Field(default_factory=list)

    @model_validator(mode="after")
    def segments_must_not_be_empty(self):
        if not self.segments:
            raise ValueError("segments list must contain at least one segment")
        return self

class LabelResponse(BaseModel):
    segments: list[ResponseSegment] = Field(default_factory=list)

    @model_validator(mode="after")
    def segments_must_not_be_empty(self):
        if not self.segments:
            raise ValueError("segments list must contain at least one segment")
        return self
