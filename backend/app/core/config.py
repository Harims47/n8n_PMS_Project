from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Project Folder Management System API"
    #DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/projectdb"
    #N8N_WEBHOOK_URL: str = "http://localhost:5678/webhook/n8n-main-flow"
    N8N_WEBHOOK_URL: str = "https://n8n-production-534b2.up.railway.app/webhook-test/n8n-main-flow"
    UPLOAD_BASE_DIR: str = "D:/Yogesh_Bro_Project/n8n_Project"
    DATABASE_URL: str = "postgresql+asyncpg://projectdb_k95w_user:s0e5g8SiVCpsSeg94UVKWhISVCeW4sS4@dpg-d7pmku0sfn5c73dl59a0-a/projectdb_k95w"
    

    class Config:
        env_file = ".env"

settings = Settings()
