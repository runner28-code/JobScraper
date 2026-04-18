import ssl
import asyncpg
import logging
from config import get_settings

logger = logging.getLogger(__name__)

pool: asyncpg.Pool | None = None

# SSL context for Supabase - disable verification for dev
ssl_ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
ssl_ctx.check_hostname = False
ssl_ctx.verify_mode = ssl.CERT_NONE


async def init_db():
    settings = get_settings()
    global pool
    pool = await asyncpg.create_pool(
        settings.database_url,
        min_size=2,
        max_size=10,
        ssl=ssl_ctx,
    )
    await create_tables()
    logger.info("Database connection pool initialized")


async def create_tables():
    global pool
    if pool is None:
        return

    async with pool.acquire() as conn:
        # Users table
        await conn.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                email VARCHAR(255) UNIQUE NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT NOW()
            )
        """)

        # Jobs table
        await conn.execute("""
            CREATE TABLE IF NOT EXISTS jobs (
                id SERIAL PRIMARY KEY,
                external_id VARCHAR(255) UNIQUE,
                title TEXT,
                company_name TEXT,
                location TEXT,
                job_url TEXT,
                description TEXT,
                posted_date TIMESTAMP,
                salary_min TEXT,
                salary_max TEXT,
                experience TEXT,
                work_type TEXT,
                remote_location TEXT,
                company_domain TEXT,
                enriched_data JSONB,
                created_at TIMESTAMP DEFAULT NOW(),
                is_active BOOLEAN DEFAULT TRUE
            )
        """)

        # Add new columns if they don't exist (migration)
        try:
            await conn.execute(
                "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS salary_min TEXT"
            )
            await conn.execute(
                "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS salary_max TEXT"
            )
            await conn.execute(
                "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS experience TEXT"
            )
            await conn.execute(
                "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS work_type TEXT"
            )
            await conn.execute(
                "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS remote_location TEXT"
            )
            await conn.execute(
                "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS company_domain TEXT"
            )
            await conn.execute(
                "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS employment_type TEXT"
            )
            await conn.execute(
                "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS ai_core_responsibilities TEXT"
            )
            await conn.execute(
                "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS ai_requirements_summary TEXT"
            )
        except Exception as e:
            logger.warning(f"Column migration: {e}")

        await conn.execute("""
            CREATE INDEX IF NOT EXISTS idx_jobs_posted_date ON jobs(posted_date)
        """)
        await conn.execute("""
            CREATE INDEX IF NOT EXISTS idx_jobs_company_name ON jobs(company_name)
        """)
        await conn.execute("""
            CREATE INDEX IF NOT EXISTS idx_jobs_is_active ON jobs(is_active)
        """)

        # User viewed jobs table
        await conn.execute("""
            CREATE TABLE IF NOT EXISTS user_viewed_jobs (
                user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                job_id INTEGER REFERENCES jobs(id) ON DELETE CASCADE,
                viewed_at TIMESTAMP DEFAULT NOW(),
                PRIMARY KEY (user_id, job_id)
            )
        """)

        await conn.execute("""
            CREATE INDEX IF NOT EXISTS idx_user_viewed_jobs_user ON user_viewed_jobs(user_id)
        """)

        # User resumes table
        await conn.execute("""
            CREATE TABLE IF NOT EXISTS user_resumes (
                id SERIAL PRIMARY KEY,
                user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                file_name VARCHAR(255) NOT NULL,
                file_content BYTEA NOT NULL,
                is_default BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT NOW()
            )
        """)

        await conn.execute("""
            CREATE INDEX IF NOT EXISTS idx_user_resumes_user ON user_resumes(user_id)
        """)

        logger.info("Database tables created/verified")


async def close_db():
    global pool
    if pool:
        await pool.close()
        logger.info("Database connection pool closed")
