from sqlalchemy import Column, String, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
import uuid
from app.database import Base

class Subfolder(Base):
    __tablename__ = "subfolders"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    name = Column(String, nullable=False)
    gdrive_folder_id = Column(String, nullable=True)
    project_id = Column(UUID(as_uuid=True), ForeignKey("projects.id", ondelete="CASCADE"), nullable=False)
    parent_id = Column(UUID(as_uuid=True), ForeignKey("subfolders.id", ondelete="CASCADE"), nullable=True)

    project = relationship("Project", back_populates="subfolders")
    files = relationship("File", back_populates="subfolder", cascade="all, delete-orphan")
    
    children = relationship("Subfolder", back_populates="parent", cascade="all, delete-orphan")
    parent = relationship("Subfolder", back_populates="children", remote_side=[id])
