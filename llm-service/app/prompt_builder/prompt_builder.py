from app.api.schemas import Segment


def build_llm_defined_prompt(segment: Segment, context: list[str], segment_type: str = None) -> str:
    # Function to build LLM prompt for llm-defined label
    repo_context = ", ".join(context)

    segment_type_block = f"""SEGMENT TYPE GUIDANCE:
    - For "class" type: label what the class represents or its purpose, not that it is a class
    - For "function" type: label what the function does, not that it is a function
    - For "import" type: label should always be "import_library" or "import_libraries"
    - For "constant" type: label what the constant configures or represents
    SEGMENT TYPE: {segment_type}""" if segment_type else """SEGMENT TYPE GUIDANCE:
    - No segment type was provided, infer it from Python syntax rules below
    - If the segment starts with "import" or "from ... import": treat as import, label should always be "import_library" or "import_libraries"
    - If the segment starts with "def ": treat as function, label what the function does
    - If the segment starts with "class ": treat as class, label what the class represents or its purpose
    - If the segment is an UPPERCASE_NAME = value assignment: treat as constant, label what it configures
    - Do NOT use inferred type as the label, use it only to guide what dimension to label
    - If none of the above apply, label the primary action the code performs"""

    return f"""[INST] <<SYS>>
    You are a code labeling assistant. Output ONLY a JSON object. No markdown. No explanation.
    <</SYS>>
    Label the code segment below with a specific 2-3 word snake_case label.
    RULES:
    - Output only: {{"label": "...", "description": "..."}}
    - Label must be 2-3 words in snake_case
    - DO NOT use singular words for label, use AT LEAST 2 words
    - Description is one sentence about what the code does
    - Base decision only on what the code explicitly does
    - If code contains multiple actions, choose the primary one

    {segment_type_block}

    CONTEXT KEYWORDS: {repo_context}

    EXAMPLES:
    Code: `import pandas as pd` (type: import)
    Output: {{"label": "import_library", "description": "Imports pandas for data manipulation."}}
    Code: `class DataPreprocessor:` (type: class)
    Output: {{"label": "data_preprocessor", "description": "Defines a class responsible for preprocessing input data."}}
    Code: `def train_model(X, y): ...` (type: function)
    Output: {{"label": "train_model", "description": "Trains a machine learning model on provided data."}}
    Code: `MAX_EPOCHS = 100` (type: constant)
    Output: {{"label": "training_epoch_limit", "description": "Sets the maximum number of training epochs."}}
    Code: `model.fit(X_train, y_train)` (type: model_training)
    Output: {{"label": "fit_model", "description": "Trains the model on training data."}}

    CODE TO CLASSIFY: {segment.content}

    Output: [/INST]"""


def build_llm_predefined_prompt(
    segment: Segment, context: list[str], system_predefined_labels: list[str], segment_type: str = None
) -> str:
    # Function to build LLM prompt for llm-predefined label
    labels_str = "\n".join(f"- {l}" for l in system_predefined_labels)
    repo_context = ", ".join(context)

    segment_type_block = f"""SEGMENT TYPE GUIDANCE:
    - Segment type tells you the CODE STRUCTURE, use it to narrow down the correct label from the list
    - For "import" type: label should always match "environment_import_modules" if present in the list
    - For "function" type: label what the function does, find the closest match in the list
    - For "class" type: label what the class represents or its purpose, find the closest match in the list
    - For "constant" type: label what the constant configures, find the closest match in the list
    SEGMENT TYPE: {segment_type}""" if segment_type else """SEGMENT TYPE GUIDANCE:
    - No segment type was provided, infer it from Python syntax rules below
    - If the segment starts with "import" or "from ... import": treat as import, label should always match "environment_import_modules" if present in the list
    - If the segment starts with "def ": treat as function, label what the function does, find the closest match in the list
    - If the segment starts with "class ": treat as class, label what the class represents or its purpose, find the closest match in the list
    - If the segment is an UPPERCASE_NAME = value assignment: treat as constant, label what it configures, find the closest match in the list
    - Do NOT use inferred type as the label, use it only to guide which label from the list to pick
    - If none of the above apply, label the primary action the code performs"""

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
    labels_str = "\n".join(f"- {l}" for l in user_predefined_labels)
    repo_context = ", ".join(context)

    segment_type_block = f"""SEGMENT TYPE GUIDANCE:
    - Segment type tells you the CODE STRUCTURE, use it to narrow down the correct label from the list
    - For "function" type: label what the function does, find the closest match in the list
    - For "class" type: label what the class represents or its purpose, find the closest match in the list
    - For "constant" type: label what the constant configures, find the closest match in the list
    - For "import" type: find the closest import-related match in the list
    SEGMENT TYPE: {segment_type}""" if segment_type else """SEGMENT TYPE GUIDANCE:
    - No segment type was provided, infer it from Python syntax rules below
    - If the segment starts with "import" or "from ... import": treat as import, find the closest import-related match in the list
    - If the segment starts with "def ": treat as function, label what the function does, find the closest match in the list
    - If the segment starts with "class ": treat as class, label what the class represents or its purpose, find the closest match in the list
    - If the segment is an UPPERCASE_NAME = value assignment: treat as constant, label what it configures, find the closest match in the list
    - Do NOT use inferred type as the label, use it only to guide which label from the list to pick
    - If none of the above apply, label the primary action the code performs"""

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