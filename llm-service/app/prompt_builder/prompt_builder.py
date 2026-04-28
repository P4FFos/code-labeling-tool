from app.api.schemas import Segment


# Function to build LLM prompt for llm-defined label
def build_llm_defined_prompt(segment: Segment, context: list[str]) -> str:
    repo_context = ", ".join(context)

    return f"""[INST] <<SYS>>
    You are a code classification assistant. Output ONLY a JSON object. No markdown. No explanation.
    <</SYS>>

    Classify the code segment below by choosing EXACTLY ONE label from the list.

    RULES:
    - Output only: {{"label": "...", "description": "..."}}
    - label should be 2-3 words in snake_case that describes what the code does
    - description is one sentence about what the code does
    - base decision only on what the code explicitly does
    - if code contains multiple actions, choose the primary one

    CONTEXT KEYWORDS: {repo_context}

    EXAMPLES:
    Code: `import pandas as pd`
    Output: {{"label": "import_library", "description": "Imports the pandas library."}}

    Code: `df = df.dropna()`
    Output: {{"label": "correct_missing_values", "description": "Removes rows with missing values."}}

    Code: `model.fit(X_train, y_train)`
    Output: {{"label": "train_model", "description": "Trains the model on training data."}}

    CODE TO CLASSIFY:
    {segment.content}

    Output: [/INST]"""


# Function to build LLM prompt for llm-predefined label
def build_llm_predefined_prompt(
    segment: Segment, context: list[str], system_predefined_labels: list[str]
) -> str:
    
    # TODO: revise this functionality
    # relevant_labels = _prefilter_labels(segment.content, context, system_predefined_labels, top_k=15)
    labels_str = "\n".join(f"- {l}" for l in system_predefined_labels)
    repo_context = ", ".join(context)

    return f"""[INST] <<SYS>>
    You are a code classification assistant. Output ONLY a JSON object. No markdown. No explanation.
    <</SYS>>

    Classify the code segment below by choosing EXACTLY ONE label from the list.

    RULES:
    - Output only: {{"label": "...", "description": "..."}}
    - label must exactly match one from the list below
    - description is one sentence about what the code does, avoid too simplistic explanation
    - base decision only on what the code explicitly does

    AVAILABLE LABELS:
    {labels_str}

    CONTEXT KEYWORDS: {repo_context}

    EXAMPLES:
    Code: `import pandas as pd`
    Output: {{"label": "environment_import_modules", "description": "Imports the pandas library."}}

    Code: `df = df.dropna()`
    Output: {{"label": "data_transform_correct_missing_values", "description": "Removes rows with missing values."}}

    Code: `model.fit(X_train, y_train)`
    Output: {{"label": "model_train_train_model", "description": "Trains the model on training data."}}

    CODE TO CLASSIFY:
    {segment.content}

    Output: [/INST]"""



# Function to build LLM prompt for user-predefined label
def build_user_predefined_prompt(
    segment: Segment, context: list[str], user_predefined_labels: list[str]
) -> str:
    labels_str = "\n".join(f"- {l}" for l in user_predefined_labels)
    repo_context = ", ".join(context)

    return f"""[INST] <<SYS>>
    You are a code classification assistant. Output ONLY a JSON object. No markdown. No explanation.
    <</SYS>>

    Classify the code segment below by choosing EXACTLY ONE label from the list.

    RULES:
    - Output only: {{"label": "...", "description": "..."}}
    - label must exactly match one from the list below
    - description is one sentence about what the code does

    AVAILABLE LABELS:
    {labels_str}

    CONTEXT KEYWORDS: {repo_context}

    CODE TO CLASSIFY:
    {segment.content}

    Output: [/INST]"""

# TODO: revise this functionality
# def _prefilter_labels(
#     code: str, context: list[str], labels: list[str], top_k: int = 15
# ) -> list[str]:
#     """
#     Keyword-based pre-filter to cut 80 labels down to top_k candidates.
#     Runs locally in microseconds — no LLM call needed.
#     """
#     code_lower = code.lower()
#     context_lower = " ".join(context).lower()
#     combined = code_lower + " " + context_lower

#     def score(label: str) -> int:
#         parts = label.replace("_", " ").split()
#         return sum(1 for part in parts if part in combined)

#     scored = sorted(labels, key=score, reverse=True)
    
#     # Always keep top_k, but ensure we keep at least the top scorer
#     # even if score is 0 (so we never send an empty list)
#     return scored[:top_k]