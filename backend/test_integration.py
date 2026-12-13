import asyncio
import httpx
from app.main import app

async def test_endpoints():
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Health check
        r_health = await client.get("/health")
        print("[1] Health Check:", r_health.status_code, r_health.json())

        # 2. Agents list
        r_agents = await client.get("/api/v1/agents/list")
        print("[2] Agents List:", r_agents.status_code, f"Loaded {len(r_agents.json())} agents")

        # 3. Agent studio execute (Senior Developer)
        print("[3] Testing Senior Developer Agent Studio Execution...")
        r_dev = await client.post("/api/v1/agents/execute", json={
            "agent_id": "coding",
            "prompt": "Write a TypeScript helper for calculating token metrics",
            "inputs": {"language": "TypeScript", "task_type": "Code Synthesis & Architecture"}
        })
        print("    Status:", r_dev.status_code)
        print("    Result Preview:\n", r_dev.json().get("result", "")[:200])

        # 4. Agent studio execute (Deep Researcher)
        print("[4] Testing Deep Researcher Agent Studio Execution...")
        r_res = await client.post("/api/v1/agents/execute", json={
            "agent_id": "researcher",
            "prompt": "Autonomous Multi-Agent Systems in 2026",
            "inputs": {"depth": "Comprehensive Dossier"}
        })
        print("    Status:", r_res.status_code)
        print("    Result Preview:\n", r_res.json().get("result", "")[:200])

        # 5. Agent studio execute (Executive Writer)
        print("[5] Testing Executive Writing Agent Studio Execution...")
        r_write = await client.post("/api/v1/agents/execute", json={
            "agent_id": "writing",
            "prompt": "Executive update on Q3 milestone completion",
            "inputs": {"tone": "Executive & Polished", "format": "Strategic Memo"}
        })
        print("    Status:", r_write.status_code)
        print("    Result Preview:\n", r_write.json().get("result", "")[:200])

        # 6. Chat message routing (Scheduler auto-routing)
        print("[6] Testing Chat Message Auto-Routing (Scheduler)...")
        r_chat = await client.post("/api/v1/chat/message", json={
            "text": "Schedule a team standup tomorrow at 4:00 PM"
        })
        print("    Status:", r_chat.status_code)
        print("    Agent Used:", r_chat.json().get("agent"))
        print("    Response:\n", r_chat.json().get("content", "")[:200])

if __name__ == "__main__":
    asyncio.run(test_endpoints())
