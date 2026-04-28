import asyncio
import logging
from sqlalchemy.ext.asyncio import create_async_engine
from app.models.project import Project
from app.models.subfolder import Subfolder
from app.models.file import File
from app.database import Base
from app.core.config import settings

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def init_models():
    logger.info("Initializing database models...")
    engine = create_async_engine(settings.DATABASE_URL, echo=True)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    logger.info("Database models initialized.")

if __name__ == "__main__":
    asyncio.run(init_models())
