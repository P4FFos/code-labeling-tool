from fastapi import APIRouter
from datetime import datetime
from app.models.schemas import LabelRequest, LabelResponse, Segment, ResponseSegment
from app.core.prompt_builder import build_prompt
from app.core.llm_client import prompt_model
from app.core.output_parser import parse_output

router = APIRouter()

@router.get("/health", tags=["health"])
async def health():
    return {
        "status": "ok",
        "timestamp": datetime.utcnow().isoformat()
    }

@router.post("/label/request", response_model=LabelResponse, tags=["label"])
async def label_request(request: LabelRequest):
    response_segments: list[ResponseSegment] = []
    for segment in request.segments:
        result = await label_segment(segment, request.context)
        response_segments.append(result)
    return LabelResponse(
        segments = response_segments
    )

async def label_segment(segment: Segment, context: list[str]) -> ResponseSegment:
    prompt = build_prompt(segment, context)
    model_response = await prompt_model(prompt)
    print(f"\nModel Response: {model_response}")
    parsed_label = parse_output(model_response)
    print(f"\nParsed label: {parsed_label}")
    return ResponseSegment(
        startLine = segment.startLine,
        endLine = segment.endLine,
        label = parsed_label
    )
