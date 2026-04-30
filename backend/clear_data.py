import asyncio
import os
import shutil
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from sqlalchemy import select, text
from app.models.project import Project
from app.models.subfolder import Subfolder
from app.models.file import File

async def main():
    engine = create_async_engine("postgresql+asyncpg://postgres:datinfi@localhost:5432/projectdb")
    async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    
    base_dir = "D:/Yogesh_Bro_Project/n8n_Project"
    
    async with async_session() as session:
        # Get all projects to delete their local folders safely
        stmt = select(Project)
        result = await session.execute(stmt)
        projects = result.scalars().all()
        
        for p in projects:
            dir_path = os.path.join(base_dir, p.name)
            if os.path.exists(dir_path) and os.path.isdir(dir_path):
                # Safety check to never delete application folders if named the same
                if p.name not in ["backend", "frontend", ".git", "venv", "alembic"]:
                    print(f"Deleting physical directory: {dir_path}")
                    try:
                        shutil.rmtree(dir_path)
                    except Exception as e:
                        print(f"Failed to delete {dir_path}: {e}")
                    
        # Truncate the entire database safely cascading to subfolders and files
        await session.execute(text("TRUNCATE TABLE projects CASCADE;"))
        await session.commit()
        print("Database truncated successfully. All records deleted.")

if __name__ == "__main__":
    asyncio.run(main())
