from pydantic import BaseModel, ConfigDict
from typing import List, Optional
from datetime import datetime
from uuid import UUID
from app.schemas.subfolder import SubfolderResponse
from app.schemas.file import FileResponse

class ProjectCreate(BaseModel):
    projectName: str
    subfolders: List[str]

class ProjectResponse(BaseModel):
    id: UUID
    name: str
    gdrive_folder_id: Optional[str] = None
    created_at: datetime
    subfolders: List[SubfolderResponse] = []

    model_config = ConfigDict(from_attributes=True)

class ProjectDetailsResponse(ProjectResponse):
    files: List[FileResponse] = []
