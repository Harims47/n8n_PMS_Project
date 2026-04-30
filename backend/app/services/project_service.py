from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from fastapi import HTTPException, status
from app.models.project import Project
from app.models.subfolder import Subfolder
from app.schemas.project import ProjectCreate
from app.utils.webhooks import call_n8n_webhook
from app.core.config import settings
import os
import logging

logger = logging.getLogger(__name__)

async def create_project(db: AsyncSession, project_in: ProjectCreate):
    # Check duplicate
    stmt = select(Project).where(Project.name == project_in.projectName)
    result = await db.execute(stmt)
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Project name already exists"
        )
    
    # Create DB records
    new_project = Project(name=project_in.projectName)
    db.add(new_project)
    await db.flush() # flush to get new_project.id
    
    # Explicitly create the base project directory
    project_dir = os.path.join(settings.UPLOAD_BASE_DIR, project_in.projectName)
    os.makedirs(project_dir, exist_ok=True)
    
    # We will keep a map of path string to subfolder UUID to handle nesting
    created_folders = {}
    
    for sf_path in project_in.subfolders:
        parts = [p.strip() for p in sf_path.split('/') if p.strip()]
        current_path = ""
        parent_id = None
        
        for part in parts:
            current_path = current_path + "/" + part if current_path else part
            if current_path not in created_folders:
                # Create the subfolder
                subfolder = Subfolder(name=part, project_id=new_project.id, parent_id=parent_id)
                db.add(subfolder)
                await db.flush()
                created_folders[current_path] = subfolder.id
                parent_id = subfolder.id
            else:
                parent_id = created_folders[current_path]
        
        # Create local physical directory for the full path
        dir_path = os.path.join(settings.UPLOAD_BASE_DIR, project_in.projectName, *parts)
        os.makedirs(dir_path, exist_ok=True)
        
    await db.commit()
    await db.refresh(new_project)
    
    # Ensure relationships are loaded for response
    stmt = select(Project).options(selectinload(Project.subfolders)).where(Project.id == new_project.id)
    result = await db.execute(stmt)
    new_project = result.scalar_one()

    # Format subfolders for n8n payload
    subfolders_payload = [
        {
            "id": str(sf.id),
            "name": sf.name,
            "parentId": str(sf.parent_id) if sf.parent_id else None
        }
        for sf in new_project.subfolders
    ]

    # Call n8n
    await call_n8n_webhook(
        settings.N8N_WEBHOOK_URL, 
        {
            "action": "create-project",
            "projectId": str(new_project.id),
            "projectName": project_in.projectName,
            "subfolders": subfolders_payload
        }
    )
    
    return new_project

async def get_all_projects(db: AsyncSession):
    stmt = select(Project).options(selectinload(Project.subfolders)).order_by(Project.created_at.desc())
    result = await db.execute(stmt)
    return result.scalars().all()

async def get_project(db: AsyncSession, project_id: str):
    stmt = select(Project).options(
        selectinload(Project.subfolders),
        selectinload(Project.files)
    ).where(Project.id == project_id)
    result = await db.execute(stmt)
    project = result.scalar_one_or_none()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
        
    return project
