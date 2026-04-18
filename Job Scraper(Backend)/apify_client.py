import httpx
import logging
from typing import Optional
from config import get_settings

logger = logging.getLogger(__name__)


async def fetch_dataset_items(dataset_id: str) -> list[dict]:
    settings = get_settings()
    
    url = f"https://api.apify.com/v2/datasets/{dataset_id}/items"
    params = {
        "token": settings.apify_api_token,
        "clean": "true",
        "format": "json"
    }
    
    async with httpx.AsyncClient(timeout=30.0) as client:
        try:
            response = await client.get(url, params=params)
            response.raise_for_status()
            items = response.json()
            logger.info(f"Fetched {len(items)} items from dataset {dataset_id}")
            return items
        except httpx.HTTPError as e:
            logger.error(f"HTTP error fetching dataset {dataset_id}: {e}")
            raise


async def fetch_dataset_items_with_retry(dataset_id: str) -> list[dict]:
    try:
        return await fetch_dataset_items(dataset_id)
    except Exception as e:
        logger.warning(f"First attempt failed, retrying in 5 seconds: {e}")
        import asyncio
        await asyncio.sleep(5)
        return await fetch_dataset_items(dataset_id)
