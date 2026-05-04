from app.api.schemas import Segment


def resolve_type_and_rule(segment_content: str, segment_type: str | None) -> tuple[str, str]:
    # Function to define rules for LLM model on how to handle code segment types 
    content = segment_content.strip() #Strip the code segment of leading and trailing whitespace

    # If type of the provided code segment is 'import' - provide a neccessary prompt rule for LLM
    if segment_type == "import" or (
        not segment_type and
        (content.startswith("import ") or content.startswith("from "))
    ):
        return "import", 'MANDATORY: label must be exactly "import_library" or "import_libraries". No other value is valid.'
    # If type of the provided code segment is 'function' - provide a neccessary prompt rule for LLM
    elif segment_type == "function" or (
        not segment_type and content.startswith("def ")
    ):
        return "function", "Label what the function does, not that it is a function."
    # If type of the provided code segment is 'class' - provide a neccessary prompt rule for LLM
    elif segment_type == "class" or (
        not segment_type and content.startswith("class ")
    ):
        return "class", "Label what the class represents or its purpose, not that it is a class."
    # If type of the provided code segment is 'constant' - provide a neccessary prompt rule for LLM
    elif segment_type == "constant" or (
        not segment_type and
        len(content.splitlines()) == 1 and
        content.split("=")[0].strip().replace("_", "").isupper()
    ):
        return "constant", "Label what the constant configures or represents."
    elif segment_type:
        # If unidentified code type is provide, then provide a generic rule for LLM
        return segment_type, "Label the primary action the code performs."

    # If the provided code segment did not match any type, then provide a generic rule for LLM
    return "general", "Label the primary action the code performs."


def build_llm_defined_prompt(segment: Segment, context: list[str], segment_type: str = None) -> str:
    # Function to build LLM prompt for llm-defined label
    repo_context = ", ".join(context) # Join context array into a string of context words separated by coma
    type, type_rule = resolve_type_and_rule(segment.content, segment_type) # Get a rule on how to handle provided code segment type

    # Return full prompt for the LLM, including all the rules for each possible code segment type
    return f"""[INST] <<SYS>>
    You are a code labeling assistant. Output ONLY a JSON object. No markdown. No explanation.
    <</SYS>>

    Label this code segment with a 2-3 word snake_case label.

    OUTPUT FORMAT (strictly):
    {{"label": "word_word", "description": "One sentence."}}

    RULES:
    - label: exactly 2-3 snake_case words
    - description: one sentence describing what the code does
    - Respond with JSON only — no prose, no markdown fences

    SEGMENT TYPE: {type}
    TYPE RULE: {type_rule}

    CONTEXT KEYWORDS: {repo_context}

    EXAMPLES:
    Code: `import pandas as pd`
    Output: {{"label": "import_library", "description": "Imports pandas for data manipulation."}}

    Code: `from sklearn.preprocessing import StandardScaler`
    Output: {{"label": "import_library", "description": "Imports StandardScaler for feature normalization."}}

    Code: `import os, sys`
    Output: {{"label": "import_libraries", "description": "Imports standard library modules for system interaction."}}

    Code: `def train_model(X, y): ...`
    Output: {{"label": "train_model", "description": "Trains a machine learning model on provided data."}}

    Code: `class DataPreprocessor:`
    Output: {{"label": "data_preprocessor", "description": "Defines a class responsible for preprocessing input data."}}

    Code: `MAX_EPOCHS = 100`
    Output: {{"label": "training_epoch_limit", "description": "Sets the maximum number of training epochs."}}

    CODE: {segment.content}
    Output: [/INST]"""


def build_llm_predefined_prompt(
    segment: Segment, context: list[str], system_predefined_labels: list[str], segment_type: str = None
) -> str:
    # Function to build LLM prompt for llm-predefined label

    # Convert a list of the system predefined labels into a bulleted, newline-separated string
    labels_str = "\n".join(f"- {l}" for l in system_predefined_labels) 
    repo_context = ", ".join(context) # Join context array into a string of context words separated by coma

    type, _ = resolve_type_and_rule(segment.content, segment_type) # Get a type of the code segment
    type_rules = {
        "import": 'label should always match "environment_import_modules" if present in the list',
        "function": "label what the function does, find the closest match in the list",
        "class": "label what the class represents or its purpose, find the closest match in the list",
        "constant": "label what the constant configures, find the closest match in the list",
    }
    # Apply provided in this prompt builder function rules to the code segment type provided (Also defines default value)
    rules = type_rules.get(type, "label the primary action the code performs, find the closest match in the list")
    segment_type_block = f"""SEGMENT TYPE GUIDANCE:
    - Segment type tells you the CODE STRUCTURE, use it to narrow down the correct label from the list
    - For "{type}" type: {rules}
    - Do NOT use inferred type as the label, use it only to guide which label from the list to pick
    SEGMENT TYPE: {type}"""

    # Return full prompt for the LLM, including all the rules for each possible code segment type
    return f"""[INST] <<SYS>>
    You are a code classification assistant. Output ONLY a JSON object. No markdown. No explanation.
    <</SYS>>
    Classify the code segment below by choosing EXACTLY ONE label from the list.
    RULES:
    - Output only: {{"label": "...", "description": "..."}}
    - Label must exactly match one from the list below
    - Description is one sentence about what the code does, avoid too simplistic explanation
    - Base decision only on what the code explicitly does
    - If code contains multiple actions, choose the primary one

    {segment_type_block}

    AVAILABLE LABELS: {labels_str}

    CONTEXT KEYWORDS: {repo_context}

    EXAMPLES:
    Code: `import pandas as pd` (type: import)
    Output: {{"label": "environment_import_modules", "description": "Imports the pandas library for data manipulation."}}
    Code: `df = df.dropna()` (type: function)
    Output: {{"label": "data_transform_correct_missing_values", "description": "Removes rows with missing values from the dataframe."}}
    Code: `model.fit(X_train, y_train)` (type: model_training)
    Output: {{"label": "model_train_train_model", "description": "Trains the model on training data."}}
    
    CODE TO CLASSIFY: {segment.content}

    Output: [/INST]"""


def build_user_predefined_prompt(
    segment: Segment, context: list[str], user_predefined_labels: list[str], segment_type: str = None
) -> str:
    # Function to build LLM prompt for user-predefined label

    # Convert a list of the user predefined labels into a bulleted, newline-separated string
    labels_str = "\n".join(f"- {l}" for l in user_predefined_labels)
    repo_context = ", ".join(context) #Join context array into a string of context words separated by coma

    type, _ = resolve_type_and_rule(segment.content, segment_type) # Get a type of the code segment
    type_rules = {
        "import": "find the closest import-related match in the list",
        "function": "label what the function does, find the closest match in the list",
        "class": "label what the class represents or its purpose, find the closest match in the list",
        "constant": "label what the constant configures, find the closest match in the list",
    }
    # Apply provided in this prompt builder function rules to the code segment type provided (Also defines default value)
    rules = type_rules.get(type, "label the primary action the code performs, find the closest match in the list")
    segment_type_block = f"""SEGMENT TYPE GUIDANCE:
    - Segment type tells you the CODE STRUCTURE, use it to narrow down the correct label from the list
    - For "{type}" type: {rules}
    - Do NOT use inferred type as the label, use it only to guide which label from the list to pick
    SEGMENT TYPE: {type}"""

    # Return full prompt for the LLM, including all the rules for each possible code segment type
    return f"""[INST] <<SYS>>
    You are a code classification assistant. Output ONLY a JSON object. No markdown. No explanation.
    <</SYS>>
    Classify the code segment below by choosing EXACTLY ONE label from the list.
    RULES:
    - Output only: {{"label": "...", "description": "..."}}
    - Label must exactly match one from the list below
    - Description is one sentence about what the code does
    - Base decision only on what the code explicitly does
    - If code contains multiple actions, choose the primary one

    {segment_type_block}

    AVAILABLE LABELS: {labels_str}

    CONTEXT KEYWORDS: {repo_context}

    CODE TO CLASSIFY: {segment.content}

    Output: [/INST]"""