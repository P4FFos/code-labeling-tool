import os
import hashlib
import diskcache
import httpx
from cachetools import LRUCache


class LLMClient:
    def __init__(self):
        self._ollama_url = os.environ.get("OLLAMA_URL")
        self._model_name = os.environ.get("MODEL_NAME")
        self._client = httpx.AsyncClient(timeout=1000)
        self._num_gpu = self._detect_gpu()

        cache_dir = os.environ.get("CACHE_DIR")
        cache_ttl = int(os.environ.get("CACHE_TTL"))
        self._disk_cache = diskcache.Cache(cache_dir)
        self._cache_ttl = cache_ttl

        self._mem_cache: LRUCache = LRUCache(maxsize=128)


    def _detect_gpu(self) -> int:
        # Function to check whether Ollama was started with GPU (if no, it falls back to CPU)
        try:
            response = httpx.get(f"{self._ollama_url}/api/tags", timeout=5)
            if response.status_code == 200:
                return 99
        except Exception:
            pass
        return 0


    def _make_cache_key(self, prompt: str) -> str:
        content = f"{self._model_name}:{prompt}"
        return hashlib.sha256(content.encode()).hexdigest()


    async def prompt(self, prompt: str) -> str:
        """POST endpoint to prompt model
        
        Sends a request to {OLLAMA_URL}/api/generate with payload containing model parameters, and prompt.
        Gets the JSON object back as a response
        """
        key = self._make_cache_key(prompt)
        # If the hash key is already present in the in-memory layer, then return it
        if key in self._mem_cache:
            return self._mem_cache[key]
        # Check if the hash key is in the disk cache
        cached = self._disk_cache.get(key)
        # If the hash key is in the disk cache, add it to in-memory cache, then return it
        if cached is not None:
            self._mem_cache[key] = cached 
            return cached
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
            f"{self._ollama_url}/api/generate", json=payload
        )
        response.raise_for_status()
        result = response.json().get("response")
        # Add LLM response to the relevant hash key
        self._mem_cache[key] = result
        self._disk_cache.set(key, result, expire=self._cache_ttl)

        return result


    async def close(self):
        self._disk_cache.close()
        await self._client.aclose()