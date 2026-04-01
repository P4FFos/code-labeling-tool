import json
from app.models.schemas import Label

def clean_string(raw: str) -> str:
    cleaned = raw.replace("\n", "").strip()
    return cleaned

def parse_output(raw: str) -> Label:
    cleaned = clean_string(raw)
    print(f"\nCleaned: {cleaned}")
    try:
        parsed = json.loads(cleaned)
    except json.JSONDecodeError as e:
        raise ValueError(f"LLM returned non-JSON")

    label = parsed.get("label", "")
    print(f"\nParsed content: {label}")
    print(type(label))
    label_description = parsed.get("description", "")
    print(f"\nParsed description: {label_description}")

    return Label(
        content = label,
        description = label_description,
        cached=False,
    )
