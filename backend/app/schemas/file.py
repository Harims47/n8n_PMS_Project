from pydantic import BaseModel, ConfigDict
from datetime import datetime
from uuid import UUID

class FileBase(BaseModel):
    file_name: str
    file_path: str

class FileCreate(FileBase):
    project_id: UUID
    subfolder_id: UUID

class FileResponse(FileBase):
    id: UUID
    project_id: UUID
    subfolder_id: UUID
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
