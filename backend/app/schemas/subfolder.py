from pydantic import BaseModel, ConfigDict
from typing import List, Optional
from datetime import datetime
from uuid import UUID

class SubfolderBase(BaseModel):
    name: str

class SubfolderCreate(SubfolderBase):
    pass

class SubfolderResponse(SubfolderBase):
    id: UUID
    project_id: UUID
    gdrive_folder_id: Optional[str] = None
    parent_id: Optional[UUID] = None

    model_config = ConfigDict(from_attributes=True)
