from pydantic import BaseModel, BeforeValidator, AfterValidator, Field, model_validator
from typing import Annotated

def segment_range_string(value: str) -> str:
    if not isinstance(value, str):
        raise ValueError("segment_range must be a string")
    parts = value.split("-")
    if len(parts) != 2:
        raise ValueError("segment_range must follow the 'start-end' format")
    start, end = parts[0].strip(), parts[1].strip()
    if not start.isdigit() or not end.isdigit():
        raise ValueError("segment_range start and end must be integers")
    return value

def range_order(value: str) -> str:
    start, end = value.split("-")
    if int(start.strip()) > int(end.strip()):
        raise ValueError("segment_range start must be less than or equal to end")
    return value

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

class Segment(BaseModel):
    id: str
    segment_range: Annotated[str, BeforeValidator(segment_range_string), AfterValidator(range_order)]
    content: str

    @model_validator(mode="after")
    def content_must_not_be_blank(self):
        if not self.content.strip():
            raise ValueError(f"segment '{self.segment_range}' is empty")
        return self

class ResponseSegment(BaseModel):
    segment_range: Annotated[str, BeforeValidator(segment_range_string), AfterValidator(range_order)]
    label: str

    @model_validator(mode="after")
    def label_must_not_be_blank(self):
        if not self.label.strip():
            raise ValueError(f"label for segment '{self.segment_range}' is empty")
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
    segments:  list[ResponseSegment] = Field(default_factory=list)

    @model_validator(mode="after")
    def segments_must_not_be_empty(self):
        if not self.segments:
            raise ValueError("segments list must contain at least one segment")
        return self

#TODO: implement Label class
