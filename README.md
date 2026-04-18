# Code Labeling Tool for Machine-Learning-Enabled Software Systems

- Frontend - React 19 + TypeScript with Vite
- Backend - NestJS REST API with TypeORM
- Database - PostgreSQL
- LLM Service - Python FastApi microservice
- LLM Model - Ollama (codellama:7b-instruct)

# Docker

### 1. Run tool fully in Docker environment
```bash
git clone https://git.chalmers.se/stefantr/code-labeling-tool.git

cd code-labeling-tool

cp .env.example .env

docker compose up --build
```

### 2. Run tool with the LLM model on host machine
```bash
git clone https://git.chalmers.se/stefantr/code-labeling-tool.git
```
In order to use local LLM model, first download Ollama client at: https://ollama.com/download. After that pull LLM model to the host machine:
```bash
cd llm-service/scripts
python3 pull_model.py
```
Run Docker container:
```bash
cd code-labeling-tool
docker compose up --build
```

Open http://localhost:5173 in your browser.

# Local

### 1. Backend
```bash
cd backend
cp .env.example .env
npm install
npm run start:dev
```

### 2. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

### 3. LLM Service

In order to use LLM model, first download Ollama client at: https://ollama.com/download.

After that pull the relevant model using provided script:
```bash
cd llm-service/scripts
python3 pull_model.py
```
