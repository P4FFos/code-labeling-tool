import json
import re


def clean_string(raw: str) -> str:
    # Function to clean LLM response from markdown, code blocks
    cleaned = raw.replace("\n", "").strip() # Removes characters representing end of the line
    cleaned = re.sub(r"```[a-z]*", "", cleaned) # Using regex strips the response of the code fences
    cleaned = cleaned.strip()
    return cleaned


def extract_json(text: str) -> dict:
    # Function to parse JSON from LLM response

    # Try parsing the entire text as JSON
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass

    # AI generated regex to match JSON object pattern (OpenAI ChatGPT-5.3)
    # https://chatgpt.com/share/6a186ab2-0504-83eb-a969-99f1087be615 
    # Use regex to extract JSON objects from the LLM response that may contain extra text or markdown
    json_pattern = r"\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}" # JSON object characters pattern
    matches = re.findall(json_pattern, text) 

    # Iterate over all found JSON matches and return the first one that parses successfully
    for match in matches:
        try:
            return json.loads(match)
        except json.JSONDecodeError:
            # If match was not parsed as JSON, try the next match
            continue

    # If no valid JSON was extracted - raise an exception
    raise ValueError(f"Could not extract valid JSON from response: {text[:200]}")


def parse_output(raw: str) -> tuple[str, str]:
    # Function to start output parsing pipeline
    cleaned = clean_string(raw) # Strip LLM response of markdown and codeblocks
    try:
        parsed = extract_json(cleaned)
    except ValueError as e:
        raise ValueError(f"LLM returned non-JSON. Error: {str(e)}")

    label = parsed.get("label", "") # Get the value of the 'label' key from parced JSON object 
    label_description = parsed.get("description", "") # Get the value of the 'description' key from parced JSON object

    return label, label_description
