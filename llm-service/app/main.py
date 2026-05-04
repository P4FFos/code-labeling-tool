import logging
from app.api.routes import router
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

# Configure root logger to INFO level so all INFO messages are captured
logging.basicConfig(level=logging.INFO)
# Name logger as the current module for traceability in log output
logger = logging.getLogger(__name__)

# Initialize the FastAPI application
app = FastAPI()

# Register all API routes defined in the router
app.include_router(router)

# Global fallback exception handler
# Catches any unhandled exception across all routes
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exception: Exception):
    # Log traceback with the request URL
    logger.exception(f"Error at {request.url}")
    # Return an 500 exception
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal Server Error"},
    )

# Entry point for running the app
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
