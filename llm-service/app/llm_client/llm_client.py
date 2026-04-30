import os
import httpx


class LLMClient:
    def __init__(self):
        self._ollama_url = os.environ.get("OLLAMA_URL")
        self._model_name = os.environ.get("MODEL_NAME")
        self._client = httpx.AsyncClient(timeout=1000)
        self._num_gpu = self._detect_gpu()

    
    def _detect_gpu(self) -> int:
        # Function to check whether Ollama was started with GPU (if no, it falls back to CPU)
        try:
            response = httpx.get(f"{self._ollama_url}/api/tags", timeout=5)
            if response.status_code == 200:
                return 99
        except Exception:
            pass
        return 0


    async def prompt(self, prompt: str) -> str:
        """POST endpoint to prompt model
        
        Sends a request to {OLLAMA_URL}/api/generate with payload containing model parameters, and prompt.
        Gets the JSON object back as a response
        """
        payload = {
            "model": self._model_name,
            "prompt": prompt,
            "stream": False,
            "format": "json",
            "options": {
                "temperature": 0.1,
                "num_predict": 512,
                "num_gpu": self._num_gpu,
            },
        }
        response = await self._client.post(
            f"{self._ollama_url}/api/generate",
            json=payload,
        )
        response.raise_for_status()
        data = response.json()
        return data.get("response")

    async def close(self):
        await self._client.aclose()