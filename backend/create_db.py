import asyncio
import asyncpg

async def create_db():
    try:
        # Connect to the default 'postgres' database
        conn = await asyncpg.connect('postgresql://postgres:postgres@localhost:5432/postgres')
        # Check if projectdb exists
        exists = await conn.fetchval("SELECT 1 FROM pg_database WHERE datname = 'projectdb'")
        if not exists:
            # We cannot run CREATE DATABASE inside a transaction block in asyncpg by default
            # so we execute it by wrapping in an unhandled transaction or just use execute
            await conn.execute("CREATE DATABASE projectdb")
            print("Database 'projectdb' created successfully.")
        else:
            print("Database 'projectdb' already exists.")
        await conn.close()
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    asyncio.run(create_db())
