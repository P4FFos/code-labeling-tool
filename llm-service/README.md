## Setup

1. Install Ollama:

        https://ollama.com/download

2. Pull the model:

        scripts/pull_model.py

3. Create basic .env file:

        OLLAMA_URL=http://localhost:11434

        MODEL_NAME=codellama:7b-python

4. Install dependencies:

    ```pip install -r requirements.txt```

6. Run the service:

    ```uvicorn app.main:app --reload --port 8001```

7. Test it:

    ```curl http://localhost:8001/api/llm/health```
