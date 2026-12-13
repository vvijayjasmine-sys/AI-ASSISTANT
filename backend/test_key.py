import asyncio
import httpx
import sys

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

import os

API_KEY = os.getenv("GEMINI_API_KEY", "")

async def test_all_models():
    list_url = f"https://generativelanguage.googleapis.com/v1beta/models?key={API_KEY}"
    async with httpx.AsyncClient(timeout=10) as client:
        res = await client.get(list_url)
        data = res.json()
        models = [m['name'] for m in data.get('models', []) if 'generateContent' in m.get('supportedGenerationMethods', [])]
        
        successful = []
        for m in models:
            url = f"https://generativelanguage.googleapis.com/v1beta/{m}:generateContent?key={API_KEY}"
            try:
                r = await client.post(url, json={
                    "contents": [{"parts": [{"text": "Hello, respond with 'OK'"}]}]
                })
                if r.status_code == 200:
                    successful.append(m)
                    print(f"[OK] WORKS: {m}")
                else:
                    print(f"[FAIL] ({r.status_code}): {m}")
            except Exception as e:
                print(f"[ERROR]: {m} - {e}")
        
        print("\n=== SUMMARY OF WORKING MODELS ===")
        for s in successful:
            print(f"  - {s}")

if __name__ == "__main__":
    asyncio.run(test_all_models())
