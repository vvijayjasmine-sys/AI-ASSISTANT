from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import Optional, Dict, Any, List
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.services.agent_orchestrator import orchestrator

router = APIRouter()

class AgentExecutionRequest(BaseModel):
    agent_id: str
    prompt: str
    inputs: Optional[Dict[str, Any]] = None
    model: Optional[str] = "gemini-flash-latest"

@router.get("/list")
async def list_agents():
    """
    Returns the fleet catalog of specialized agents, capabilities, and preset templates.
    """
    agents = [
        {
            "id": "orchestrator",
            "name": "AI Orchestrator",
            "role": "Central Fleet Coordinator & Intent Router",
            "category": "Core",
            "desc": "Analyzes prompts, coordinates tools, delegates tasks across specialized sub-agents, and produces synthesized multi-step execution plans.",
            "status": "Active (Always-On)",
            "model": "Gemini Flash Live",
            "capabilities": ["Autonomous Routing", "Multi-Agent Delegation", "Tool Orchestration", "Dynamic Execution Plans"],
            "targetTab": "chat",
            "presets": [
                "Plan full project architecture for a high-concurrency SaaS backend",
                "Analyze and coordinate dependencies for upcoming milestone release",
                "Synthesize research, code tasks, and calendar events for new feature"
            ]
        },
        {
            "id": "coding",
            "name": "Senior Developer Agent",
            "role": "Code Synthesis, Architecture & Diagnostics",
            "category": "Engineering",
            "desc": "Architects clean TypeScript, Python, and SQL solutions, explains complex algorithms, debugs stack traces, and writes comprehensive unit tests.",
            "status": "Active",
            "model": "Gemini Flash Live",
            "capabilities": ["Full-Stack Code Synthesis", "Error Diagnostics", "SQL Architecture", "Unit Test Generation"],
            "targetTab": "tools",
            "presets": [
                "Generate a robust async TypeScript API client with auto-retry and type safety",
                "Debug complex async/await race condition in Python FastAPI",
                "Write optimized PostgreSQL query with index strategy for time-series events",
                "Architect a reactive state management pattern with optimistic UI updates"
            ]
        },
        {
            "id": "researcher",
            "name": "Deep Researcher Agent",
            "role": "Empirical Knowledge Synthesis & Verified Citations",
            "category": "Research",
            "desc": "Gathers deep academic and empirical insights, structures verified citations, analyzes counter-arguments, and compiles executive research dossiers.",
            "status": "Active",
            "model": "Gemini Flash Live",
            "capabilities": ["Topic Synthesis", "Verified Citations", "Executive Dossiers", "Trade-Off Analysis"],
            "targetTab": "research",
            "presets": [
                "Breakthroughs in multi-agent LLM systems and token optimization in 2026",
                "Vector database retrieval benchmarks: HNSW vs GraphRAG comparison",
                "Cognitive micro-breaks and knowledge worker productivity metrics",
                "Decentralized identity architecture using WebAuthn & passkeys"
            ]
        },
        {
            "id": "scheduler",
            "name": "Smart Scheduler Agent",
            "role": "Time-Blocking & Calendar Conflict Resolver",
            "category": "Productivity",
            "desc": "Parses natural language meeting requests, checks real-time calendar conflicts, optimizes productivity timeblocks, and creates structured calendar events.",
            "status": "Active",
            "model": "Gemini Flash Live",
            "capabilities": ["Event Creation", "Conflict Detection", "Timeblock Optimization", "Smart Reminders"],
            "targetTab": "calendar",
            "presets": [
                "Schedule a 45-minute Q3 Architecture Alignment sync tomorrow at 3:00 PM",
                "Find the best 1-hour deep work focus block on Friday afternoon",
                "Set up an urgent Client Sprint Review meeting on next Monday at 10:00 AM"
            ]
        },
        {
            "id": "summarizer",
            "name": "Document Intelligence Summarizer",
            "role": "RAG, Document Parsing & Action Extraction",
            "category": "Documents",
            "desc": "Extracts executive summaries, critical takeaways, action items, and financial tables from PDFs, DOCX, CSV, and transcripts.",
            "status": "Active",
            "model": "Gemini Flash Live",
            "capabilities": ["PDF/DOCX Text Parsing", "Semantic RAG Q&A", "Action Item Extractor", "Executive Summaries"],
            "targetTab": "documents",
            "presets": [
                "Extract all action items, owners, and deadlines from meeting transcript",
                "Generate a 3-bullet executive summary with financial table highlights",
                "Compare core arguments and identify risks from uploaded technical report"
            ]
        },
        {
            "id": "writing",
            "name": "Executive Writing Agent",
            "role": "High-Stakes Strategic Communication",
            "category": "Writing",
            "desc": "Drafts polished executive memos, investor updates, client emails, and thought leadership articles with perfect tone calibration.",
            "status": "Active",
            "model": "Gemini Flash Live",
            "capabilities": ["Executive Memos", "Tone Calibration", "Investor Updates", "Client Follow-ups"],
            "targetTab": "tools",
            "presets": [
                "Draft an executive Q3 roadmap update for board members & stakeholders",
                "Write a persuasive proposal for adopting multi-agent productivity automation",
                "Draft a high-priority incident postmortem memo with corrective actions"
            ]
        },
        {
            "id": "bi_analyst",
            "name": "Data & Business Intelligence Agent",
            "role": "KPI Modeling & Strategic Analytics",
            "category": "Analytics",
            "desc": "Analyzes complex datasets, generates KPI summaries, models scenario projections, and suggests high-ROI business initiatives.",
            "status": "Active",
            "model": "Gemini Flash Live",
            "capabilities": ["KPI Modeling", "Financial Projections", "Data Synthesis", "Scenario Analysis"],
            "targetTab": "tools",
            "presets": [
                "Analyze SaaS churn reduction strategies with quantitative ROI estimates",
                "Model customer acquisition cost (CAC) vs Lifetime Value (LTV) projections",
                "Create a quarterly OKR performance dashboard breakdown"
            ]
        },
        {
            "id": "game",
            "name": "Cognitive Break Room & Wellness",
            "role": "Mental Focus Reset & Refresh Challenges",
            "category": "Wellness",
            "desc": "Quick 3-minute mental sharpness exercises including Memory Grid, Math Blitz, Word Anagrams, and Focus recharge routines.",
            "status": "Active",
            "model": "Gemini Flash Live",
            "capabilities": ["Mental Math Speed", "Memory Grid", "Anagram Solver", "Focus Recharge"],
            "targetTab": "game",
            "presets": [
                "Start a 3-minute mental math agility challenge",
                "Generate a fast logic puzzle to reset cognitive focus",
                "Give me a 2-minute breathing and screen-fatigue reset guide"
            ]
        }
    ]
    return agents

@router.post("/execute")
async def execute_agent(req: AgentExecutionRequest, db: AsyncSession = Depends(get_db)):
    """
    Executes a specialized agent task directly from the Agent Hub Studio workbench.
    """
    user_id = 1
    output = await orchestrator.execute_specialized_agent(
        agent_id=req.agent_id,
        prompt=req.prompt,
        inputs=req.inputs or {},
        model=req.model or "gemini-flash-latest",
        user_id=user_id,
        session=db
    )
    return output
