## Debug
To run service separately:

1. Run Ollama container:
```bash
docker run -d -v ollama:/root/.ollama -p 11434:11434 --name ollama ollama/ollama
```
2. Start model:
```bash 
docker exec -it ollama ollama run codellama:7b-instruct
```
2. Build ML-service container:
```bash
docker build -t ml-service .
```
3. Run ML-container:
```bash
docker run -p 8001:8001 ml-service
```
4. Test service:
```bash
curl http://localhost:8001/api/llm/health
```
