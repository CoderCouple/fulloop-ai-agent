from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
from dotenv import load_dotenv

# Import app1 and app2
from coding.coding_interview_controller import app1
from resumeReview.resumeController import app2
from preScreening.preScreeningController import app3

load_dotenv()

# Create the main FastAPI application
main_app = FastAPI()

# Add middleware to allow CORS (optional, for cross-origin requests)
main_app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allow all methods
    allow_headers=["*"],  # Allow all headers
)

# Mount app1 and app2
main_app.mount("/v1/coding", app1)
main_app.mount("/v1/resume", app2)
main_app.mount("/v1/preScreen", app3)

# Health Check API
@main_app.get("/v1")
def health_check():
    return {"result":"OK", "statusCode":200}

# Run the application
if __name__ == "__main__":
    uvicorn.run("main:main_app", host="0.0.0.0", port=8000, reload=True, workers=20)
