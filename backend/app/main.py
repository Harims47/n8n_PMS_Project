from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import projects, files, webhooks
from app.core.config import settings

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Backend API for Project Folder Management System",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, this should be specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(projects.router)
app.include_router(files.router)
app.include_router(webhooks.router)

@app.get("/")
async def root():
    return {"message": "Welcome to Project Folder Management API"}
