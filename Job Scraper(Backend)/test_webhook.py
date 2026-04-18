import httpx
import hmac
import hashlib
import json
import asyncio

WEBHOOK_SECRET = "your_webhook_secret"
BASE_URL = "http://localhost:8000"

sample_payload = {
    "eventType": "ACTOR.RUN.SUCCEEDED",
    "eventData": {
        "actorId": "test-actor-id",
        "actorRunId": "test-run-id"
    },
    "resource": {
        "defaultDatasetId": "abc123"
    }
}


def generate_signature(payload: bytes) -> str:
    signature = hmac.new(
        WEBHOOK_SECRET.encode(),
        payload,
        hashlib.sha256
    ).hexdigest()
    return f"SHA256:{signature}"


async def test_webhook():
    payload = json.dumps(sample_payload).encode()
    signature = generate_signature(payload)
    
    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"{BASE_URL}/api/webhooks/apify-jobs",
            content=payload,
            headers={
                "Content-Type": "application/json",
                "X-Apify-Signature": signature
            }
        )
    
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")
    return response


async def test_health():
    async with httpx.AsyncClient() as client:
        response = await client.get(f"{BASE_URL}/api/health")
    
    print(f"Health Status: {response.status_code}")
    print(f"Response: {response.json()}")
    return response


async def test_list_jobs():
    async with httpx.AsyncClient() as client:
        response = await client.get(f"{BASE_URL}/api/jobs?limit=10")
    
    print(f"Jobs List Status: {response.status_code}")
    print(f"Response: {response.json()}")
    return response


async def main():
    print("=== Testing Webhook ===")
    await test_webhook()
    
    print("\n=== Testing Health ===")
    await test_health()
    
    print("\n=== Testing List Jobs ===")
    await test_list_jobs()


if __name__ == "__main__":
    asyncio.run(main())
