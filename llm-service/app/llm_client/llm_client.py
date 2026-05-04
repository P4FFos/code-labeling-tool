import os
import hashlib
import diskcache
import httpx
from cachetools import LRUCache


class LLMClient:
    def __init__(self):
        # Get environment for the LLM model from Docker
        self._ollama_url = os.environ.get("OLLAMA_URL")
        self._model_name = os.environ.get("MODEL_NAME")
        self._client = httpx.AsyncClient(timeout=1000)
        self._num_gpu = self._detect_gpu() # Parameter to control how many layers of a model are offloaded to the GPU
        # Get environment for the disk cache of LLM responses from Docker 
        cache_dir = os.environ.get("CACHE_DIR")
        cache_ttl = int(os.environ.get("CACHE_TTL"))
        self._disk_cache = diskcache.Cache(cache_dir)
        self._cache_ttl = cache_ttl # time-to-live (TTL)
        # Initialize in-memory cache with a stack size (the maximum number of unique remembered responses)
        self._mem_cache: LRUCache = LRUCache(maxsize=128)


    def _detect_gpu(self) -> int:
        # Function to check whether Ollama was started with GPU (if no, it falls back to CPU)
        # Return number of model layers offloaded to the GPU
        try:
            # Check is done via sending a request to the api/ps, which return a list of running models
            response = httpx.get(f"{self._ollama_url}/api/ps", timeout=5)
            if response.status_code == 200:
                models = response.json().get("models", [])
                if models:
                    # If any VRAM usage by the active model is detected, then the model is running with GPU
                    gpu_active = any(m.get("size_vram", 0) > 0 for m in models)
                    return 99 if gpu_active else 0
                else:
                    # If no active models are running at the moment, then return 0 (just in case)  
                    return 0 
        except Exception:
            pass
        return 0


    def _make_cache_key(self, prompt: str) -> str:
        # Function to create a hash key for a prompt, that will be binded to a specific LLM response
        content = f"{self._model_name}:{prompt}"
        return hashlib.sha256(content.encode()).hexdigest()


    async def prompt(self, prompt: str) -> str:
        """POST endpoint to prompt model
        
        First, generate a hash key for a received prompt. After that, check if the key is present in the in-memory cache.
        If is not in the in-memory cache - check the disk cache.  
        If the hash key is present in any cache layer, then return the response associated with it.
        Otherwise, send a request to {OLLAMA_URL}/api/generate with payload containing model parameters, and prompt.
        Gets the JSON object back as a response.
        """
        key = self._make_cache_key(prompt)
        # If the hash key is already present in the in-memory layer, then return value under that key (response)
        if key in self._mem_cache:
            return self._mem_cache[key]
        # Check if the hash key is in the disk cache
        cached = self._disk_cache.get(key)
        # If the hash key is in the disk cache, add it to in-memory cache, then return value under that key (response)
        if cached is not None:
            self._mem_cache[key] = cached 
            return cached
        # Prepare payload to prompt the model. Includes model parameters.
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