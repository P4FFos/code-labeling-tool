import os
import pull_model_docker as puller
import uvicorn

MODEL = os.environ['MODEL_NAME']
OLLAMA_URL = os.environ['OLLAMA_URL']
PORT = int(os.environ['PORT'])


if __name__ == "__main__":
    print("Checking if model is pulled...")
    if not puller.is_model_pulled(MODEL):
        print("Model is not pulled. Pulling...")
        puller.pull_model(MODEL)
    else:
        print("Model is pulled.")

    print("Starting the service...")
    uvicorn.run("app.main:app",host="0.0.0.0", port=PORT, reload=True)

    

