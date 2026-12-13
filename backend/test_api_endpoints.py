import asyncio
import httpx
import sys

# Ensure UTF-8 output on Windows
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

async def run_tests():
    print("[TEST] Starting PerAssist Full-Stack Backend Integration Tests...")
    
    from app.main import app
    from app.db.session import init_db

    await init_db()
    print("[OK] DB Schema and Seeds Verified")

    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://testserver/api/v1") as client:
        # 1. Health check
        res = await client.get("http://testserver/health")
        assert res.status_code == 200, f"Health check failed: {res.text}"
        print("[OK] 1. Health check endpoint OK:", res.json())

        # 2. Auth guest login
        res = await client.post("/auth/guest")
        assert res.status_code == 200, f"Guest login failed: {res.text}"
        token = res.json().get("access_token")
        headers = {"Authorization": f"Bearer {token}"}
        print("[OK] 2. Guest Auth OK - User:", res.json()["user"]["name"])

        # 3. Conversations
        res = await client.get("/conversations/", headers=headers)
        assert res.status_code == 200
        convs = res.json()
        assert len(convs) > 0, "No seeded conversations found"
        print(f"[OK] 3. Conversations OK - Found {len(convs)} threads")

        # 4. Multi-Agent Chat: Scheduling Intent
        print("-> Testing Orchestrator -> Scheduler Routing...")
        res = await client.post("/chat/message", json={
            "text": "Schedule a product demo meeting tomorrow at 3 PM",
            "model": "gemini-1.5-flash",
            "agent": "orchestrator"
        }, headers=headers)
        assert res.status_code == 200, f"Chat message failed: {res.text}"
        chat_data = res.json()
        assert chat_data["agent"] == "scheduler", f"Expected scheduler agent, got {chat_data['agent']}"
        print("[OK] 4. Orchestrator -> Scheduler Routing OK:", chat_data["meta_data"].get("event_card", {}))

        # 5. Multi-Agent Chat: Research Intent
        print("-> Testing Orchestrator -> Researcher Routing...")
        res = await client.post("/chat/message", json={
            "text": "/research Quantum Computing Superposition Benchmarks",
            "model": "gemini-1.5-flash",
            "agent": "orchestrator"
        }, headers=headers)
        assert res.status_code == 200
        r_data = res.json()
        assert r_data["agent"] == "researcher"
        assert len(r_data["meta_data"].get("sources", [])) > 0
        print("[OK] 5. Orchestrator -> Researcher Routing OK - Citations:", len(r_data["meta_data"]["sources"]))

        # 6. Task Management & AI Breakdown
        res = await client.get("/tasks/", headers=headers)
        assert res.status_code == 200
        tasks = res.json()
        print(f"[OK] 6. Tasks List OK - Found {len(tasks)} tasks")

        res = await client.post("/tasks/ai-breakdown", json={
            "title": "Build AI Model Deployment Pipeline",
            "description": "Containerize backend and set up auto-scaling on Kubernetes"
        }, headers=headers)
        assert res.status_code == 200
        subtasks = res.json().get("subtasks", [])
        assert len(subtasks) >= 3
        print(f"[OK] 7. AI Task Breakdown OK - Generated {len(subtasks)} subtasks")

        # 7. Calendar & Conflict Detection
        res = await client.get("/calendar/events", headers=headers)
        assert res.status_code == 200
        events = res.json()
        print(f"[OK] 8. Calendar Events OK - Found {len(events)} events")

        # Check conflict on the meeting we just created
        res = await client.post("/calendar/check-conflicts", json={
            "start_time": events[0]["start_time"],
            "end_time": events[0]["end_time"]
        }, headers=headers)
        assert res.status_code == 200
        conflict_data = res.json()
        assert conflict_data["has_conflicts"] == True
        print("[OK] 9. Real-time Conflict Detection OK - Detected overlap correctly")

        # 8. Document Intelligence & RAG
        res = await client.get("/documents/", headers=headers)
        assert res.status_code == 200
        docs = res.json()
        assert len(docs) > 0
        doc_id = docs[0]["id"]
        print(f"[OK] 10. Documents List OK - Found {len(docs)} docs")

        res = await client.post(f"/documents/{doc_id}/query", json={
            "question": "What is the primary backend architecture?"
        }, headers=headers)
        assert res.status_code == 200
        rag_res = res.json()
        assert "answer" in rag_res
        print("[OK] 11. Document RAG Query OK - Generated answer with context")

        # 9. Game Room Score Submission & Stats
        res = await client.post("/game/score", json={
            "game_type": "memory",
            "score": 120,
            "streak": 5,
            "time_seconds": 45
        }, headers=headers)
        assert res.status_code == 200
        print("[OK] 12. Game Room Score Submission OK - High score:", res.json()["high_score"])

        res = await client.get("/game/stats", headers=headers)
        assert res.status_code == 200
        print("[OK] 13. Game Room Stats OK:", res.json()["stats"]["memory"])

        # 10. AI Tools Execution
        res = await client.post("/tools/execute", json={
            "tool_id": "email_writer",
            "inputs": {
                "recipient": "Sarah",
                "topic": "Architecture Alignment",
                "key_points": "Multi-agent routing benchmarks are complete.",
                "tone": "Professional"
            }
        })
        assert res.status_code == 200
        print("[OK] 14. AI Tools Hub (Email Writer) OK - Result length:", len(res.json()["result"]))

        # 11. Global Search
        res = await client.get("/search/?q=architecture", headers=headers)
        assert res.status_code == 200
        search_res = res.json()
        print("[OK] 15. Global Search OK - Found across entities:", {
            "conversations": len(search_res["conversations"]),
            "documents": len(search_res["documents"]),
            "tasks": len(search_res["tasks"]),
            "events": len(search_res["events"])
        })

    print("\n[SUCCESS] ALL 15 AUTOMATED INTEGRATION TESTS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    asyncio.run(run_tests())
