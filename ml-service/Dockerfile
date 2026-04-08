FROM python:3.11-slim

WORKDIR /app

EXPOSE 8001

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt


ENV PYTHONPATH=/app
ENV OLLAMA_URL=http://localhost:11434
ENV MODEL_NAME=codellama:7b-instruct

CMD ["uvicorn", "app.main:app", "--reload", "--port", "8001"]
