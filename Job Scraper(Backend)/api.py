from fastapi import APIRouter, HTTPException, Query, Depends
from typing import Optional
from datetime import datetime
import asyncpg

from models import (
    Job,
    JobListResponse,
    HealthResponse,
    UserResponse,
)
import database
from auth import get_current_user

router = APIRouter()


def get_pool() -> asyncpg.Pool:
    return database.pool


@router.get("/api/health", response_model=HealthResponse)
async def health_check():
    db_status = "ok"
    try:
        async with get_pool().acquire() as conn:
            await conn.execute("SELECT 1")
    except Exception:
        db_status = "error"

    return HealthResponse(status="ok", database=db_status)


@router.get("/api/jobs", response_model=JobListResponse)
async def list_jobs(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    company: Optional[str] = Query(None),
    title: Optional[str] = Query(None),
    location: Optional[str] = Query(None),
    work_type: Optional[str] = Query(None),
    experience: Optional[str] = Query(None),
    posted_date: Optional[str] = Query(None),
    sort_by: str = Query("posted_date", pattern="^(posted_date|title|company_name)$"),
    order: str = Query("desc", pattern="^(asc|desc)$"),
):
    valid_sort_columns = {
        "posted_date": "posted_date",
        "title": "title",
        "company_name": "company_name",
    }

    sort_column = valid_sort_columns.get(sort_by, "posted_date")
    sort_order = "DESC" if order == "desc" else "ASC"

    conditions = ["is_active = TRUE"]
    params = []
    param_index = 1

    if company:
        conditions.append(f"company_name ILIKE ${param_index}")
        params.append(f"%{company}%")
        param_index += 1

    if title:
        conditions.append(f"title ILIKE ${param_index}")
        params.append(f"%{title}%")
        param_index += 1

    if location:
        conditions.append(f"location ILIKE ${param_index}")
        params.append(f"%{location}%")
        param_index += 1

    if work_type:
        conditions.append(f"work_type ILIKE ${param_index}")
        params.append(f"%{work_type}%")
        param_index += 1

    if experience:
        conditions.append(f"experience ILIKE ${param_index}")
        params.append(f"%{experience}%")
        param_index += 1

    if posted_date:
        date_obj = datetime.strptime(posted_date, "%Y-%m-%d").date()
        conditions.append(f"DATE(posted_date) = ${param_index}")
        params.append(date_obj)
        param_index += 1

    where_clause = " AND ".join(conditions)

    count_query = f"SELECT COUNT(*) FROM jobs WHERE {where_clause}"
    data_query = f"""
        SELECT id, external_id, title, company_name, location, job_url, 
               description, posted_date, salary_min, salary_max, experience,
               work_type, remote_location, company_domain, employment_type,
               ai_core_responsibilities, ai_requirements_summary,
               enriched_data, created_at, is_active
        FROM jobs 
        WHERE {where_clause}
        ORDER BY {sort_column} {sort_order}
        LIMIT ${param_index} OFFSET ${param_index + 1}
    """

    params.extend([limit, skip])

    async with get_pool().acquire() as conn:
        total = await conn.fetchval(count_query, *params[: param_index - 1])
        rows = await conn.fetch(data_query, *params)

    jobs = [Job(**dict(row)) for row in rows]

    return JobListResponse(total=total, skip=skip, limit=limit, jobs=jobs)


@router.get("/api/jobs/viewed")
async def get_viewed_jobs(current_user: UserResponse = Depends(get_current_user)):
    async with get_pool().acquire() as conn:
        rows = await conn.fetch(
            """
            SELECT job_id FROM user_viewed_jobs 
            WHERE user_id = $1
            """,
            current_user.id,
        )
    return {"job_ids": [row["job_id"] for row in rows]}


@router.post("/api/jobs/viewed/{job_id}")
async def mark_job_viewed(
    job_id: int, current_user: UserResponse = Depends(get_current_user)
):
    async with get_pool().acquire() as conn:
        await conn.execute(
            """
            INSERT INTO user_viewed_jobs (user_id, job_id)
            VALUES ($1, $2)
            ON CONFLICT (user_id, job_id) DO NOTHING
            """,
            current_user.id,
            job_id,
        )
    return {"status": "ok"}


@router.get("/api/jobs/{job_id}", response_model=Job)
async def get_job(job_id: int):
    async with get_pool().acquire() as conn:
        row = await conn.fetchrow(
            """
            SELECT id, external_id, title, company_name, location, job_url,
                   description, posted_date, salary_min, salary_max, experience,
                   work_type, remote_location, company_domain, employment_type,
                   ai_core_responsibilities, ai_requirements_summary,
                   enriched_data, created_at, is_active
            FROM jobs 
            WHERE id = $1
        """,
            job_id,
        )

    if not row:
        raise HTTPException(status_code=404, detail="Job not found")

    import logging

    logger = logging.getLogger(__name__)
    logger.info(
        f"Job {job_id} data: ai_core_responsibilities={row.get('ai_core_responsibilities')}, ai_requirements_summary={row.get('ai_requirements_summary')}"
    )

    return Job(**dict(row))
