import httpx

async def prompt_model(prompt: str) -> str:
    payload = {
        "model": "codellama:7b-instruct",
        "prompt": prompt,
        "stream": False,
        "options": {
            "temperature": 0.1,
            "num_predict": 256,
        },
    }

    async with httpx.AsyncClient(timeout = 1000) as client:
        response = await client.post(
            f"http://localhost:11434/api/generate",
            json=payload,
        )
        response.raise_for_status()

    data = response.json()
    model_output = data.get("response")
    return model_output
