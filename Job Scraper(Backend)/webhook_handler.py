import hmac
import hashlib
import json
import logging
from datetime import datetime
from fastapi import BackgroundTasks, HTTPException, Request
from config import get_settings
from apify_client import fetch_dataset_items_with_retry
from database import pool

logger = logging.getLogger(__name__)


def verify_signature(payload: bytes, signature: str) -> bool:
    settings = get_settings()

    if settings.environment == "dev":
        return True

    if not signature or not settings.webhook_secret:
        return False

    expected = hmac.new(
        settings.webhook_secret.encode(), payload, hashlib.sha256
    ).hexdigest()

    return hmac.compare_digest(f"SHA256:{expected}", signature)


def parse_webhook_payload(data: dict) -> str:
    if not data.get("resource"):
        raise HTTPException(status_code=400, detail="Missing resource in payload")

    dataset_id = data["resource"].get("defaultDatasetId")
    if not dataset_id:
        raise HTTPException(
            status_code=400, detail="Missing defaultDatasetId in payload"
        )

    return dataset_id


def to_str(val):
    """Convert value to string, handling complex types."""
    if val is None:
        return None
    if isinstance(val, (dict, list)):
        return json.dumps(val)
    return str(val)


def to_datetime(val):
    """Convert ISO date string to datetime object."""
    if not val:
        return None
    try:
        return datetime.fromisoformat(val.replace("Z", "+00:00"))
    except (ValueError, AttributeError):
        return None


async def process_dataset(dataset_id: str):
    from database import pool

    logger.info(f"Starting background processing for dataset: {dataset_id}")

    try:
        items = await fetch_dataset_items_with_retry(dataset_id)

        if not items:
            logger.warning(f"No items found in dataset {dataset_id}")
            return

        if pool is None:
            logger.error("Database pool not initialized")
            return

        async with pool.acquire() as conn:
            for item in items:
                external_id = item.get("id")
                if not external_id:
                    continue

                await conn.execute(
                    """
                    INSERT INTO jobs (external_id, title, company_name, location, job_url, description, posted_date, salary_min, salary_max, experience, work_type, remote_location, company_domain, employment_type, ai_core_responsibilities, ai_requirements_summary)
                    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
                    ON CONFLICT (external_id) DO UPDATE SET
                        title = EXCLUDED.title,
                        company_name = EXCLUDED.company_name,
                        location = EXCLUDED.location,
                        job_url = EXCLUDED.job_url,
                        description = EXCLUDED.description,
                        posted_date = EXCLUDED.posted_date,
                        salary_min = EXCLUDED.salary_min,
                        salary_max = EXCLUDED.salary_max,
                        experience = EXCLUDED.experience,
                        work_type = EXCLUDED.work_type,
                        remote_location = EXCLUDED.remote_location,
                        company_domain = EXCLUDED.company_domain,
                        employment_type = EXCLUDED.employment_type,
                        ai_core_responsibilities = EXCLUDED.ai_core_responsibilities,
                        ai_requirements_summary = EXCLUDED.ai_requirements_summary,
                        is_active = TRUE
                """,
                    external_id,
                    item.get("title"),
                    item.get("organization"),
                    to_str(item.get("locations_raw")),
                    item.get("url"),
                    to_str(item.get("description_text")),
                    to_datetime(item.get("date_posted")),
                    to_str(item.get("ai_salary_minvalue")),
                    to_str(item.get("ai_salary_maxvalue")),
                    to_str(item.get("ai_experience_level")),
                    to_str(item.get("ai_work_arrangement")),
                    to_str(item.get("ai_remote_location")),
                    to_str(item.get("domain_derived")),
                    to_str(item.get("employment_type")),
                    to_str(item.get("ai_core_responsibilities")),
                    to_str(item.get("ai_requirements_summary")),
                )

            logger.info(
                f"Successfully processed {len(items)} jobs from dataset {dataset_id}"
            )

    except Exception as e:
        logger.error(f"Error processing dataset {dataset_id}: {e}", exc_info=True)


async def handle_webhook(request: Request, background_tasks: BackgroundTasks):
    settings = get_settings()

    payload = await request.body()
    signature = request.headers.get("X-Apify-Signature", "")

    if not verify_signature(payload, signature):
        logger.warning(f"Invalid signature for webhook at {datetime.now()}")
        raise HTTPException(status_code=401, detail="Invalid signature")

    try:
        data = json.loads(payload)
    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Invalid JSON payload")

    dataset_id = parse_webhook_payload(data)

    logger.info(
        f"Webhook received - dataset_id: {dataset_id}, timestamp: {datetime.now()}"
    )

    background_tasks.add_task(process_dataset, dataset_id)

    return {"status": "accepted"}
