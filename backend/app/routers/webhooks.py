from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from uuid import UUID
from typing import Optional
from app.database import get_db
from app.models.project import Project
from app.models.subfolder import Subfolder

router = APIRouter(prefix="/webhooks", tags=["Webhooks"])

class GDriveFolderUpdate(BaseModel):
    entity_id: UUID
    entity_type: str  # "project" or "subfolder"
    gdrive_folder_id: str

@router.post("/update-gdrive-id", status_code=status.HTTP_200_OK)
async def update_gdrive_folder_id(payload: GDriveFolderUpdate, db: AsyncSession = Depends(get_db)):
    if payload.entity_type == "project":
        stmt = select(Project).where(Project.id == payload.entity_id)
        result = await db.execute(stmt)
        project = result.scalar_one_or_none()
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")
        
        project.gdrive_folder_id = payload.gdrive_folder_id
        await db.commit()
        return {"message": "Project GDrive folder ID updated successfully"}
        
    elif payload.entity_type == "subfolder":
        stmt = select(Subfolder).where(Subfolder.id == payload.entity_id)
        result = await db.execute(stmt)
        subfolder = result.scalar_one_or_none()
        if not subfolder:
            raise HTTPException(status_code=404, detail="Subfolder not found")
            
        subfolder.gdrive_folder_id = payload.gdrive_folder_id
        await db.commit()
        return {"message": "Subfolder GDrive folder ID updated successfully"}
        
    else:
        raise HTTPException(status_code=400, detail="Invalid entity_type. Must be 'project' or 'subfolder'")
