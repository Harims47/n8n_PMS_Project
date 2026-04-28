from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from app.database import get_db
from app.schemas.project import ProjectCreate, ProjectResponse, ProjectDetailsResponse
from app.services import project_service

router = APIRouter(prefix="/api/projects", tags=["projects"])

@router.post("", response_model=ProjectResponse, status_code=201)
async def create_project(project_in: ProjectCreate, db: AsyncSession = Depends(get_db)):
    return await project_service.create_project(db, project_in)

@router.get("", response_model=List[ProjectResponse])
async def get_projects(db: AsyncSession = Depends(get_db)):
    return await project_service.get_all_projects(db)

@router.get("/{id}", response_model=ProjectDetailsResponse)
async def get_project(id: str, db: AsyncSession = Depends(get_db)):
    return await project_service.get_project(db, id)
