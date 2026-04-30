from fastapi import APIRouter, Depends, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from app.database import get_db
from app.schemas.file import FileResponse
from app.services import file_service

router = APIRouter(prefix="/api", tags=["files"])

@router.post("/upload", response_model=FileResponse, status_code=201)
async def upload_file(
    file: UploadFile = File(...),
    projectName: str = Form(...),
    subfolderId: str = Form(...),
    db: AsyncSession = Depends(get_db)
):
    return await file_service.upload_file(db, file, projectName, subfolderId)

@router.get("/projects/{id}/files", response_model=List[FileResponse])
async def get_project_files(id: str, db: AsyncSession = Depends(get_db)):
    return await file_service.get_files_by_project(db, id)
