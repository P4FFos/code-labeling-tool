## Usage

Service supports two running profiles:

1(Default): Ollama model runs on host machine;

2: Ollama model runs inside docker environment.

To use the second profile, add environmental variable `COMPOSE_PROFILES=model`:

```bash
COMPOSE_PROFILES=model docker compose up
```
## Debug
To run service separately:

1. Run Ollama container:
```bash
docker run -d -v ollama:/root/.ollama -p 11434:11434 --name ollama ollama/ollama
```
2. Build ML-service container:
```bash
docker build -t ml-service .
```
3. Run ML-container:
```bash
docker run -p 8000:8000 --env PORT=8000 --env OLLAMA_URL=http://localhost:11434 --env MODEL=codellama:7b-instruct ml-service
```
4. Test service:
```bash
curl http://localhost:8000/api/llm/health
```
