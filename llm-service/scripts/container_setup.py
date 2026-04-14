import os
import time

import pull_model_docker as puller
import requests
import uvicorn

MODEL = os.environ["MODEL_NAME"]
OLLAMA_URL = os.environ["OLLAMA_URL"]
PORT = int(os.environ["PORT"])


def wait_for_model_service(url=OLLAMA_URL, timeout=60, interval=5):
    start = time.time()

    while time.time() - start < timeout:
        try:
            response = requests.get(url, timeout=3)
            if response.status_code == 200:
                print("Model service reached, proceding.")
                return True
        except requests.exceptions.RequestException:
            pass  # service not ready yet

        print("Waiting for service...")
        time.sleep(interval)

    raise TimeoutError(f"Model service at {url} did not become ready in time")


if __name__ == "__main__":
    print("Checking if the model service is running...")
    wait_for_model_service()

    print("Model service reached.")
    print("")
    print("Checking if model is pulled...")
    if not puller.is_model_pulled(MODEL):
        print("Model is not pulled. Pulling...")
        puller.pull_model(MODEL)
    else:
        print("Model is pulled.")

    print("Starting the service...")
    uvicorn.run(
        "app.main:app", host="0.0.0.0", port=PORT, reload=False, log_level="info"
    )
