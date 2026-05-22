# Code Labeling Tool for Machine-Learning-Enabled Software Systems

- Frontend - React 19 + TypeScript with Vite
- Backend - NestJS REST API with TypeORM
- Database - PostgreSQL
- LLM Service - Python FastApi microservice
- LLM Model - Ollama (qwen2.5-coder:7b)


# Clone the repository
```bash
git clone https://git.chalmers.se/stefantr/code-labeling-tool.git
cd code-labeling-tool
```

# Run with Docker

### Option 1: Run Docker with Ollama on the Host Machine

1. Create .env from .env.example:
```
cp .env.example .env
```

2. Leave both COMPOSE_PROFILES disabled in the .env:
``` 
# to run model in the docker (with CPU)
# COMPOSE_PROFILES=model

# to run model in the docker (with GPU)
# COMPOSE_PROFILES=model-gpu
```

3. Install Ollama: 
```
https://ollama.com/download
```

4. Pull the model: 
```bash
cd llm-service/scripts
python3 pull_model.py
```

5. Start the application:
```bash
cd ../..
docker compose up --build
```

6. Open in your browser: 
```
http://localhost:5173
```

### Option 2: Run everything in Docker

1. Create .env from .env.example:
```
cp .env.example .env
```

2. Enable COMPOSE_PROFILES=model in the .env:
``` 
# to run model in the docker (with CPU)
COMPOSE_PROFILES=model

# to run model in the docker (with GPU)
# COMPOSE_PROFILES=model-gpu
```

3. Start the application:
```bash
docker compose up --build
```

4. Open in your browser: 
```
http://localhost:5173
```

### Option 3: Run Docker with GPU Ollama Model
1. Create .env from .env.example:
```
cp .env.example .env
```

2. Enable COMPOSE_PROFILES=model-gpu in the .env: 
```
# to run model in the docker (with CPU)
# COMPOSE_PROFILES=model

# to run model in the docker (with GPU)
COMPOSE_PROFILES=model-gpu
```

3. Start the application:
```bash
docker compose up --build
```

4. Open in your browser: 
```
http://localhost:5173
```

# Run locally

### Step 1. Start the Backend
```bash
cd backend
cp .env.example .env
npm install
npm run start:dev
```

### Step 2. Start the Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

### Step 3. Start Ollama Model

1. Install Ollama: 
```
https://ollama.com/download
```

2. Pull the model: 
```bash
cd llm-service/scripts
python3 pull_model.py
```

### Run Model Evaluation

## SETUP 
To run the notebook, create a python environment and install the packages specified in "requirements.txt" file. For example, if you are using `pip`, run:
```bash
pip install -r requirements.txt
```

## USAGE 

You can use IDE of your preference to use the notebook. Alternatively, you can start a jupyter notebook by running `jupyter notebook` in the terminal. 
