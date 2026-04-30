import json
import re


def clean_string(raw: str) -> str:
    # Function to clean LLM response from markdown, code blocks
    cleaned = raw.replace("\n", "").strip()
    cleaned = re.sub(r"```[a-z]*", "", cleaned)
    cleaned = cleaned.strip()
    return cleaned


def extract_json(text: str) -> dict:
    # Function to parse JSON from LLM response
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass

    json_pattern = r"\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}"
    matches = re.findall(json_pattern, text)

    for match in matches:
        try:
            return json.loads(match)
        except json.JSONDecodeError:
            continue

    raise ValueError(f"Could not extract valid JSON from response: {text[:200]}")


def parse_output(raw: str) -> tuple[str, str]:
    # Function to start output parsing pipeline
    cleaned = clean_string(raw)
    try:
        parsed = extract_json(cleaned)
    except ValueError as e:
        raise ValueError(f"LLM returned non-JSON. Error: {str(e)}")

    label = parsed.get("label", "")
    label_description = parsed.get("description", "")

    return label, label_description
