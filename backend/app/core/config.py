from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Project Folder Management System API"
    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/projectdb"
    N8N_WEBHOOK_URL_CREATE_PROJECT: str = "http://localhost:5678/webhook/create-project"
    N8N_WEBHOOK_URL_UPLOAD_FILE: str = "http://localhost:5678/webhook-test/upload-file"
    UPLOAD_BASE_DIR: str = "D:/Yogesh_Bro_Project/n8n_Project"

    class Config:
        env_file = ".env"

settings = Settings()
