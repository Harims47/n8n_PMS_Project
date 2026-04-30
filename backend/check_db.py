import asyncio
import os
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from sqlalchemy import select
from app.models.subfolder import Subfolder
from app.models.project import Project
from app.models.file import File

async def main():
    engine = create_async_engine("postgresql+asyncpg://postgres:datinfi@localhost:5432/projectdb")
    async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    
    async with async_session() as session:
        print("\n--- RECENT PROJECTS ---")
        stmt = select(Project).order_by(Project.created_at.desc()).limit(3)
        result = await session.execute(stmt)
        projects = result.scalars().all()
        for p in projects:
            print(f"Project: {p.name} | GDrive ID: {p.gdrive_folder_id}")

        print("\n--- SUBFOLDERS ---")
        if projects:
            latest_project = projects[0]
            stmt = select(Subfolder).where(Subfolder.project_id == latest_project.id)
            result = await session.execute(stmt)
            subfolders = result.scalars().all()
            for sf in subfolders:
                print(f"Subfolder: {sf.name} | GDrive ID: {sf.gdrive_folder_id}")

asyncio.run(main())
