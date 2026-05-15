from datetime import datetime

from app.api.schemas import Label, LabelRequest, LabelResponse, Segment
from app.llm_client.llm_client import LLMClient
from app.output_parser.output_parser import parse_output
from app.prompt_builder.prompt_builder import (
    build_llm_defined_prompt,
    build_llm_predefined_prompt,
    build_user_predefined_prompt,
)
from fastapi import APIRouter, HTTPException

router = APIRouter() # Instantiate router
llm_client = LLMClient() # Instantiate LLM client

MAX_RETRIES = 2


@router.get("/api/llm/health", tags=["health"])
async def health():
    """GET endpoint to check if LLM service is alive
    
    Sends request to /api/llm/health
    """
    return {"status": "ok", "timestamp": datetime.utcnow().isoformat()}


@router.post("/api/llm/analyze", response_model=LabelResponse, tags=["analyze"])
async def label_request(request: LabelRequest):
    """POST endpoint to analyze file/segment
    
    Accepts a request to /api/llm/analyze containing a JSON object with code segments to analyze all relevant data.
    As a responce returns an object containing a list of generated labels.
    """

    # Validate labelType (If labeltype, that is not present in the list, is provided - raise an exception)
    allowed_label_types = ["llm-defined", "llm-predefined", "user-predefined"]
    if request.labelType not in allowed_label_types:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid labelType: {request.labelType}.",
        )

    # Validate predefinedLabels are provided for predefined label types of requests 
    # (If predefinedLabels, that is not present in the list, is provided - raise an exception)
    if request.labelType in ["llm-predefined", "user-predefined"]:
        if not hasattr(request, "predefinedLabels") or not request.predefinedLabels:
            raise HTTPException(
                status_code=400,
                detail="PredefinedLabels are required.",
            )

    # Start pipeline to label the segment
    response_segments: list[Label] = []
    # The pipeline is used for each code segment provided in the labeling request from the backend
    for segment in request.segments:
        result = await label_segment(
            segment, request.context, request.labelType, request.predefinedLabels
        )
        response_segments.append(result)

    return LabelResponse(labels=response_segments)


async def label_segment(
    segment: Segment,
    context: list[str],
    label_type: str,
    predefined_labels: list[str] = None,
) -> Label:
    # Function to start file/segment analysis pipeline

    # Build prompt based on the provided label_type
    if label_type == "llm-defined":
        prompt = build_llm_defined_prompt(segment, context, segment.type)
    elif label_type == "llm-predefined":
        prompt = build_llm_predefined_prompt(segment, context, predefined_labels, segment.type)
    elif label_type == "user-predefined":
        prompt = build_user_predefined_prompt(segment, context, predefined_labels, segment.type)
    else:
        # If invalid label_type is provided - raise an exception
        raise ValueError(f"Invalid label_type: {label_type}")

    for attempt in range(MAX_RETRIES):
        model_response = await llm_client.prompt(prompt) # Prompt model for a response
        parsed_label, parsed_description = parse_output(model_response) # Parse provided LLM response (from JSON) 
        if label_type == "llm-defined" or parsed_label in predefined_labels:
            llm_client.cache_response(prompt, model_response)  # Cache valid LLM response
            return Label(
                startLine=segment.startLine,
                endLine=segment.endLine,
                label=parsed_label,
                description=parsed_description,
            )

    raise HTTPException(
        status_code=500,
        detail="Model failed to produce a valid predefined label.",
    )
