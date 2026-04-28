from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from fastapi import HTTPException, status, UploadFile
from app.models.project import Project
from app.models.subfolder import Subfolder
from app.models.file import File
from app.utils.webhooks import call_n8n_webhook_file
from app.core.config import settings
import os
import aiofiles
import logging

logger = logging.getLogger(__name__)

async def upload_file(db: AsyncSession, file: UploadFile, project_name: str, subfolder_name: str):
    # Validate project and subfolder
    stmt = select(Project).where(Project.name == project_name)
    result = await db.execute(stmt)
    project = result.scalar_one_or_none()
    
    if not project:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
        
    stmt = select(Subfolder).where(Subfolder.project_id == project.id, Subfolder.name == subfolder_name)
    result = await db.execute(stmt)
    subfolder = result.scalar_one_or_none()
    
    if not subfolder:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Subfolder not found in project")

    # Reconstruct the full hierarchical path
    path_parts = []
    current_sf = subfolder
    while current_sf:
        path_parts.insert(0, current_sf.name)
        if current_sf.parent_id:
            stmt = select(Subfolder).where(Subfolder.id == current_sf.parent_id)
            result = await db.execute(stmt)
            current_sf = result.scalar_one_or_none()
        else:
            current_sf = None
            
    full_subfolder_path = os.path.join(*path_parts)

    # Prevent duplicate
    stmt = select(File).where(File.subfolder_id == subfolder.id, File.file_name == file.filename)
    result = await db.execute(stmt)
    if result.scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="File already exists in this subfolder")
        
    # Create directory if missing
    dir_path = os.path.join(settings.UPLOAD_BASE_DIR, project_name, full_subfolder_path)
    os.makedirs(dir_path, exist_ok=True)
    
    file_path = os.path.join(dir_path, file.filename)
    
    # Validate Size (e.g. limit to 50MB)
    MAX_FILE_SIZE = 50 * 1024 * 1024 
    
    # Save file
    size = 0
    try:
        async with aiofiles.open(file_path, 'wb') as out_file:
            while content := await file.read(1024 * 1024):  # read in 1MB chunks
                size += len(content)
                if size > MAX_FILE_SIZE:
                    raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail="File too large")
                await out_file.write(content)
    except Exception as e:
        logger.error(f"Failed to write file: {e}")
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Could not save file")

    # DB Insert
    db_file = File(
        file_name=file.filename,
        file_path=file_path,
        project_id=project.id,
        subfolder_id=subfolder.id
    )
    db.add(db_file)
    await db.commit()
    await db.refresh(db_file)

    # Webhook
    await call_n8n_webhook_file(
        settings.N8N_WEBHOOK_URL_UPLOAD_FILE,
        file_path,
        str(project.id),
        project_name,
        subfolder.gdrive_folder_id,
        subfolder_name,
        full_subfolder_path
    )

    return db_file

async def get_files_by_project(db: AsyncSession, project_id: str):
    stmt = select(File).where(File.project_id == project_id).order_by(File.created_at.desc())
    result = await db.execute(stmt)
    return result.scalars().all()
