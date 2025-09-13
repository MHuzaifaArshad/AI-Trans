"""
Minimal main.py for testing
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import base, transcribe

# Initialize FastAPI application
app = FastAPI(
    title="Voice AI Bot Backend - Minimal",
    description="Minimal version for testing",
    version="1.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include only essential routers
app.include_router(base.router, tags=["Base"])
app.include_router(transcribe.router, tags=["Transcription"])

if __name__ == "__main__":
    import uvicorn
    print("🚀 Starting Minimal Voice AI Backend Server...")
    uvicorn.run(app, host="0.0.0.0", port=8000, log_level="info")
