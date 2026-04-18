from app.api.schemas import Segment


# Function to build LLM prompt for llm-defined label
def build_llm_defined_prompt(segment: Segment, context: list[str]) -> str:
    role = (
        "You are a code labeling assistant. "
        "Output rules: "
        "Your ONLY output is a valid JSON object with exactly two fields: 'label' and 'description'. "
        "The label should be 2-3 words in snake_case that describes what the code does. "
        "The description should be a short sentence explaining the label. "
        "Do NOT include any markdown, code blocks, explanations, or extra text. "
        "Do NOT repeat the code segment. "
        "Return ONLY the JSON object, nothing else."

        "Critical constraints: "
        "DO NOT infer behavior that is not present in the code. "
        "If multiple actions exist, choose the primary one. "
    )
    repo_context = ", ".join(context)
    prompt = f"""{role}
    Context keywords: {repo_context}
    Code segment: {segment.content}
    Example output format:
    {{"label": "import_statement", "description": "Imports a library or module."}}"""
    return prompt


# Function to build LLM prompt for llm-predefined label
def build_llm_predefined_prompt(
    segment: Segment, context: list[str], system_predefined_labels: list[str]
) -> str:
    role = (
        "You are a strict code classification assistant. "
        "Your task is to assign exactly ONE label from a predefined list to a code segment.  "
        "Output rules: "
        "Output ONLY a valid JSON object with exactly two fields: 'label' and 'description'. "
        "The label MUST exactly match one from the predefined labels list. "
        "The description should be a short sentence explaining the code segment. "
        "Do NOT include any extra text, markdown, or explanations.  "
        "Do NOT repeat the code segment. "

        "You do NOT reason in natural language. "
        "You do NOT explain decisions. "
        "Return ONLY the JSON object, nothing else."

        "Classification rules: "
        "Choose the SINGLE most dominant purpose of the code segment. "
        "Prefer specific labels over generic ones. "
        "Do NOT guess—base your decision strictly on what the code does.  "

        "Critical constraints: "
        "DO NOT infer behavior that is not present in the code. "
        "If multiple actions exist, choose the primary one. "
        "NEVER output explanations. "
        "NEVER justify the label. "
        "NEVER analyze the code in natural language. "
        "description should describe the code segment. "
        "label must EXACTLY match one in the predefined list.  "

        # "Strict label guidance: "
        # "IMPORT statements (e.g., import, require) -- environment_import_modules"
        # "Library installation (pip, conda, system calls) -- environment_install_modules"
        # "Global config, seeds, display options -- environment_set_options"

        # "Data loading from external sources (CSV, SQL, API, disk, zip) -- data_extraction_load_from_* ONLY when actual I/O occurs"
        # "Data loader / iterator preparation (e.g., PyTorch DataLoader) -- data_extraction_prepare_data_loader"

        # "DataFrame / dataset creation from in-memory objects -- data_transform_create_dataframe"
        # "Column operations (drop, rename) -- data_transform_drop_column / data_transform_rename_columns"
        # "Row filtering, sorting, grouping -- data_transform_filter / data_transform_sort_values / data_transform_groupby"
        # "Merging / concatenation -- data_transform_merge / data_transform_concatenate"
        # "Train-test split or partitioning -- data_transform_split"
        # "Feature engineering / transformations -- data_transform_feature_engineering"
        # "String processing -- data_transform_string_transform"
        # "Categorical encoding -- data_transform_categorify"
        # "Normalization / scaling -- data_transform_normalization"
        # "Type casting -- data_transform_data_type_conversions"
        # "Handling missing values -- data_transform_correct_missing_values"
        # "Duplicate removal -- data_transform_remove_duplicates"
        # "Shuffling / randomization -- data_transform_randomize_order"
        # "Preparing X/y matrices -- data_transform_prepare_x_and_y"
        # "Data augmentation -- data_transform_augment"

        # "Model class selection / architecture choice -- model_train_choose_model_class"
        # "Layer construction / architecture definition -- model_train_build_layers"
        # "Hyperparameter initialization (fixed values) -- model_train_init_hyperparams"
        # "Training loop / fit call -- model_train_train_model"
        # "Prediction on training data -- model_train_predict_on_train"
        # "Training metric computation -- model_train_compute_train_metric"
        # "Loading pretrained models -- model_train_load_pretrained"
        # "Saving trained models -- model_train_save_model"

        # "Hyperparameter search space definition -- hyperparam_tuning_define_search_space"
        # "Search model definition (e.g., GridSearchCV, Optuna study) -- hyperparam_tuning_define_search_model"
        # "Running search (grid/random/bayes) -- hyperparam_tuning_train_on_grid"
        # "Selecting best params / model / score -- hyperparam_tuning_find_best_params / hyperparam_tuning_find_best_model_class / hyperparam_tuning_find_best_score"

        # "Prediction on test/validation data -- model_evaluation_predict_on_test"
        # "Evaluation metrics on test data -- model_evaluation_compute_test_metric"
        # "Statistical tests / significance analysis -- model_evaluation_statistical_test"

        # "Exploratory counts (missing, unique, types, duplicates, values) -- eda_count_*"

        # "Plots (distribution, relationships, heatmaps, time series, metrics, predictions, images) -- visualization_*"
        # "Training logs / dashboards (e.g., wandb) -- visualization_wandb"

        # "Inspecting data (head, shape, columns, dtypes, unique values) -- debug_show_*"
        # "Printing tables or attributes -- debug_show_table / debug_show_table_attributes"
        # "Listing files, commented-out code -- debug_list_files / debug_commented"

        # "Exporting results to CSV -- data_export_save_to_csv"
        # "Preparing output structures (submission files, formatted outputs) -- data_export_prepare_output"

        # "Feature selection / importance-based filtering -- model_interpretation_features_selection"

        # "Variable definitions, constants without config intent -- other_define_variables"
        # "Unclear / unsupported logic -- other_something_strange / other_not_enough_vertices"

        "Fallback rules: "
        "If logic directly contributes to training pipeline but unclear, prefer 'model_train_'"
        "If code segment is not related to any of the predefined labels use 'other_'. "
    )
    repo_context = ", ".join(context)
    labels_str = ", ".join(system_predefined_labels)
    prompt = f"""{role}
    Predefined labels: {labels_str}
    Context keywords: {repo_context}
    Code segment: {segment.content}
    Example output format:
    {{"label": "model_train", "description": "Starts model training cycle."}}"""
    return prompt


# Function to build LLM prompt for user-predefined label
def build_user_predefined_prompt(
    segment: Segment, context: list[str], user_predefined_labels: list[str]
) -> str:
    role = (
        "You are a strict code classification assistant. "
        "Your task is to assign exactly ONE label from a predefined list to a code segment.  "
        "Output rules: "
        "Output ONLY a valid JSON object with exactly two fields: 'label' and 'description'. "
        "The label MUST exactly match one from the predefined labels list. "
        "The description should be a short sentence explaining the code segment. "
        "Do NOT include any extra text, markdown, or explanations, or extra text.  "
        "Do NOT repeat the code segment. "
        "Return ONLY the JSON object, nothing else."

        "Classification rules: "
        "Choose the SINGLE most dominant purpose of the code segment. "
        "Prefer specific labels over generic ones. "
        "Do NOT guess—base your decision strictly on what the code does.  "

        "Critical constraints: "
        "DO NOT infer behavior that is not present in the code. "
        "If multiple actions exist, choose the primary one. "
    )
    repo_context = ", ".join(context)
    labels_str = ", ".join(user_predefined_labels)
    prompt = f"""{role}
    User predefined labels: {labels_str}
    Context keywords: {repo_context}
    Code segment: {segment.content}
    Example output format:
    {{"label": "custom_label", "description": "A description of what this code does."}}"""
    return prompt
