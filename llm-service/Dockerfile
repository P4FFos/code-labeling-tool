FROM python:3.11-slim

WORKDIR /app

EXPOSE 8000
ENV PYTHONPATH=/app

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

COPY . .

CMD ["python", "./scripts/container_setup.py"]
