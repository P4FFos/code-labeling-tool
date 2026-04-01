from app.models.schemas import Segment

def build_prompt(segment: Segment, context: list[str]) -> str:
    role = (
        "You are a code labeling assistant. "
        "Your only output is a short label of 2 words that describes what the code does. And a short description of the label."
        "Use a snake case for the label text formatting. "
        "Format the output as a VALID JSON. "
        "No explanations, no markdown, no extra text. Only the JSON containing label and description."
    )
    repo_context = ", ".join(context)

    prompt = f"""{role}

    Context keywords: {repo_context}

    Code segment: {segment.content}"""

    return prompt
