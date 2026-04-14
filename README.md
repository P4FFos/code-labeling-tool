# Code Labeling Tool for Machine-Learning-Enabled Software Systems

## Service description
- Frontend - React 19 + TypeScript with Vite
- Backend - NestJS REST API with TypeORM
- Database - PostgreSQL
- LLM Service - Python FastApi microservice
- LLM Model - Ollama (codellama:7b-instruct)

## Quick Start
### Docker

```bash

git clone https://git.chalmers.se/stefantr/code-labeling-tool-for-machine-learning-enabled-software-systems.git

cd code-labeling-tool-for-machine-learning-enabled-software-systems

docker compose up --build
```

Open http://localhost:5173 in your browser

### Local

#### 1. Backend
```bash
cd backend
cp .env.example .env
npm install
npm run start:dev
```

#### 2. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

#### 3. LLM Service
Service supports two running profiles:

1(Default): Ollama model runs on host machine;

2: Ollama model runs inside docker environment.

#### To use the second profile, add environmental variable `COMPOSE_PROFILES=model`:

```bash
COMPOSE_PROFILES=model docker compose up
```

#### To run service separately:

1. Run Ollama container:
```bash
docker run -d -v ollama:/root/.ollama -p 11434:11434 --name ollama ollama/ollama
```
2. Build LLM-service container:
```bash
docker build -t llm-service .
```
3. Run llm-container:
```bash
docker run -p 8000:8000 --env PORT=8000 --env OLLAMA_URL=http://localhost:11434 --env MODEL=codellama:7b-instruct llm-service
```
4. Test service:
```bash
curl http://localhost:8000/api/llm/health
```
