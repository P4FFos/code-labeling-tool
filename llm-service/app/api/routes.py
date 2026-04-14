from datetime import datetime

from app.llm_client.llm_client import prompt_model
from app.output_parser.output_parser import parse_output
from app.prompt_builder.prompt_builder import build_prompt
from app.api.schemas import Label, LabelRequest, LabelResponse, Segment
from fastapi import APIRouter

router = APIRouter()


@router.get("/api/llm/health", tags=["health"])
async def health():
    return {"status": "ok", "timestamp": datetime.utcnow().isoformat()}


@router.post("/api/llm/analyze", response_model=LabelResponse, tags=["analyze"])
async def label_request(request: LabelRequest):
    response_segments: list[Label] = []
    for segment in request.segments:
        result = await label_segment(segment, request.context)
        response_segments.append(result)
    return LabelResponse(labels=response_segments)


async def label_segment(segment: Segment, context: list[str]) -> Label:
    prompt = build_prompt(segment, context)
    model_response = await prompt_model(prompt)
    print(f"\nModel Response: {model_response}")
    parsed_label, parsed_description = parse_output(model_response)
    print(f"\nParsed label: {parsed_label}")
    return Label(
        startLine=segment.startLine,
        endLine=segment.endLine,
        label=parsed_label,
        description=parsed_description,
    )
