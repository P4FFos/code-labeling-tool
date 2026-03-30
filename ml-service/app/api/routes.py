from fastapi import APIRouter
from datetime import datetime
from app.models.schemas import LabelRequest, LabelResponse
#TODO: implement actual functions in next issues
from app.core.prompt_builder import build_prompt
# from app.core.llm_client import prompt_model
# from app.core.output_parser import parse_output

router = APIRouter()

@router.get("/health", tags=["health"])
def health():
    return {
        "status": "ok",
        "timestamp": datetime.utcnow().isoformat()
    }

#TODO: adjust the endpoint after prompt builder is impelemented
@router.post("/label/request", response_model=LabelResponse, tags=["label"])
def label_request(request: LabelRequest):
    for segment in request.segments:
        label_segment(segment, request.context)
    return LabelResponse(
        segments = [{
            "segment_range": "17-24",
            "label": "this is placeholder label"
        }]
    )

#TODO: add actual implementation of the pipeline in following issues
def label_segment(segment, context: list[str]):
    prompt = build_prompt(segment, context)
    print(prompt)
