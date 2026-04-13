import requests
import os


MODEL = os.environ['MODEL_NAME']
OLLAMA_URL = os.environ['OLLAMA_URL']



def pull_model(model, host=OLLAMA_URL) -> None:
    url = f"{host}/api/pull"
    payload = {"model": model}

    print(f"Pulling model: {model}...\n")

    with requests.post(url, json=payload, stream=True) as resp:
        resp.raise_for_status()

        for line in resp.iter_lines():
            if line:
                print(line.decode("utf-8"))

    print(f"\n {model} has been pulled.")

def is_model_pulled(model, host=OLLAMA_URL) -> None:
    url = f"{host}/api/tags"

    resp = requests.get(url)
    data = resp.json()
    for resp_model in data['models']:
        if resp_model['name'] == model:
            return True
    return False




if __name__ == "__main__":
    if not is_model_pulled(MODEL):
        pull_model(MODEL)
    else:
        print(f"{MODEL} is already pulled.")
