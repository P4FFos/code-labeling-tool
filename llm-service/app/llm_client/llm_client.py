import os

import httpx


# REST {OLLAMA_URL}/api/generate endpoint to prompt the model
async def prompt_model(prompt: str) -> str:
    OLLAMA_URL = os.environ.get("OLLAMA_URL")
    MODEL_NAME = os.environ.get("MODEL_NAME")

    payload = {
        "model": MODEL_NAME,
        "prompt": prompt,
        "stream": False,
        "options": {
            "temperature": 0.1,
            "num_predict": 512,
        },
    }

    async with httpx.AsyncClient(timeout=1000) as client:
        response = await client.post(
            f"{OLLAMA_URL}/api/generate",
            json=payload,
        )
        response.raise_for_status()

    data = response.json()
    model_output = data.get("response")
    return model_output
