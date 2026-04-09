from app.models.schemas import Segment


def build_prompt(segment: Segment, context: list[str]) -> str:
    role = (
        "You are a code labeling assistant. "
        "Your ONLY output is a valid JSON object with exactly two fields: 'label' and 'description'. "
        "The label should be 2-3 words in snake_case that describes what the code does. "
        "The description should be a short sentence explaining the label. "
        "Do NOT include any markdown, code blocks, explanations, or extra text. "
        "Do NOT repeat the code segment. "
        "Return ONLY the JSON object, nothing else."
    )
    repo_context = ", ".join(context)

    prompt = f"""{role}

    Context keywords: {repo_context}

    Code segment: {segment.content}

    Example output format:
    {{"label": "import_statement", "description": "Imports a library or module."}}"""

    return prompt
