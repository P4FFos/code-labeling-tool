import requests
import os


# Get environment for the LLM model from Docker
MODEL = os.environ["MODEL_NAME"]
OLLAMA_URL = os.environ["OLLAMA_URL"]


def pull_model(model, host=OLLAMA_URL) -> None:
    """Pull a model via the /api/pull endpoint

    The response is streamed and each status line is printed to stdout so
    progress is visible during the downloads
    """
    url = f"{host}/api/pull"
    payload = {"model": model}

    print(f"Pulling model: {model}...\n")

    with requests.post(url, json=payload, stream=True) as resp:
        resp.raise_for_status()  # Abort early on any HTTP error

        # Decode and print each streamed status line
        for line in resp.iter_lines():
            if line:
                print(line.decode("utf-8"))

    print(f"\n {model} has been pulled.")


def is_model_pulled(model, host=OLLAMA_URL) -> None:
    """Check whether a model is already available in the local Ollama instance

    Sends request to the /api/tags endpoint, which returns metadata for every model
    that has been pulled, and searches for an exact name match
    Returns True if the model is present locally, False otherwise
    """
    url = f"{host}/api/tags"

    resp = requests.get(url)
    data = resp.json()
    # Iterate over the list of locally available models
    for resp_model in data["models"]:
        if resp_model["name"] == model:
            return True
    return False


if __name__ == "__main__":
    # Pull the model only if it is not already present
    if not is_model_pulled(MODEL):
        pull_model(MODEL)
    else:
        print(f"{MODEL} is already pulled.")
