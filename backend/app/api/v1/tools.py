from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional, Dict, Any
from app.services.ai_service import ai_service

router = APIRouter()

class ToolExecutionRequest(BaseModel):
    tool_id: str
    inputs: Dict[str, Any]
    model: Optional[str] = "gemini-flash-latest"

@router.post("/execute")
async def execute_tool(req: ToolExecutionRequest):
    tool_id = req.tool_id
    inputs = req.inputs
    model = req.model or "gemini-flash-latest"

    prompt = ""
    sys_prompt = (
        "You are ChatVJ Tools Hub and Executive Writing Suite. "
        "Generate high-quality, professional, beautifully formatted markdown content based on the requested tool."
    )

    if tool_id == "email_writer":
        recipient = inputs.get("recipient", "Colleague / Stakeholders")
        tone = inputs.get("tone", "Professional & Executive")
        topic = inputs.get("topic", "Project Update")
        key_points = inputs.get("key_points", "")
        prompt = (
            f"Draft a {tone.lower()} executive email to {recipient} regarding '{topic}'.\n"
            f"Key details to include:\n{key_points}\n\n"
            "Format clearly with Subject Line, Salutation, Executive Summary paragraph, Key Bullet Points, Next Steps, and Professional Sign-off."
        )

    elif tool_id == "proposal_writer":
        title = inputs.get("title", "Project Initiative")
        client = inputs.get("client", "Prospective Partner")
        budget = inputs.get("budget", "Flexible / Milestone-based")
        scope = inputs.get("scope", "")
        prompt = (
            f"Write a persuasive, structured Business Proposal for '{title}' to {client}.\n"
            f"Budget / Timeline: {budget}\n"
            f"Scope & Objectives:\n{scope}\n\n"
            "Structure into: 1. Executive Summary & Value Proposition, 2. Problem Statement, 3. Proposed Solution & Deliverables, 4. Implementation Timeline & Milestones, 5. Projected ROI."
        )

    elif tool_id == "linkedin_post":
        topic = inputs.get("topic", "AI Productivity and Future of Work")
        hook = inputs.get("hook", "Key lessons learned")
        tone = inputs.get("tone", "Thought Leadership")
        key_takeaways = inputs.get("key_takeaways", "")
        prompt = (
            f"Draft a viral, high-engagement LinkedIn thought leadership post about '{topic}'.\n"
            f"Opening Hook Style: {hook}\n"
            f"Tone: {tone}\n"
            f"Core Takeaways:\n{key_takeaways}\n\n"
            "Format with strong one-line hook, concise spaced paragraphs, key bullet points, engaging question at the end, and 3-5 relevant hashtags."
        )

    elif tool_id == "meeting_notes":
        transcript = inputs.get("transcript", "")
        meeting_title = inputs.get("meeting_title", "Team Sync")
        prompt = (
            f"Convert the following meeting transcript/notes from '{meeting_title}' into structured meeting minutes:\n\n"
            f"{transcript}\n\n"
            "Structure into: 1. 🎯 Executive Summary, 2. 🔑 Key Decisions Made, 3. ⚡ Action Items (Owner + Deadline), 4. ❓ Open Questions / Next Steps."
        )

    elif tool_id == "grammar_fixer":
        text = inputs.get("text", "")
        tone = inputs.get("tone", "Executive & Polished")
        prompt = (
            f"Transform and polish the following text to an articulate, {tone.lower()} standard:\n\n"
            f"\"{text}\"\n\n"
            "Provide:\n"
            "1. 🌟 Enhanced Version (Ready to Use)\n"
            "2. 🔍 Key Improvements & Tone Calibration Notes\n"
            "3. 📊 Readability Score & Impact Rating"
        )

    elif tool_id == "code_explainer":
        code = inputs.get("code", "")
        language = inputs.get("language", "Python")
        detail = inputs.get("detail_level", "Standard")
        prompt = (
            f"Explain the following {language} code at a {detail.lower()} depth level:\n\n"
            f"```{language}\n{code}\n```\n\n"
            "Include: 1. High-level Architecture Purpose, 2. Line-by-line / Block Breakdown, 3. Time/Space Complexity ($O$), 4. Refactoring & Optimization Suggestions."
        )

    elif tool_id == "sql_generator":
        schema = inputs.get("schema", "")
        requirement = inputs.get("requirement", "")
        dialect = inputs.get("dialect", "PostgreSQL")
        prompt = (
            f"Write a clean, production-grade {dialect} query for the following requirement:\n\n"
            f"Requirement: {requirement}\n"
            f"Table Schema / Context: {schema}\n\n"
            "Include: 1. Complete SQL Query with syntax highlighting, 2. Index Strategy & Optimization, 3. Execution Plan Explanation."
        )

    elif tool_id == "daily_planner":
        tasks = inputs.get("tasks", "")
        work_hours = inputs.get("work_hours", "9:00 AM - 5:00 PM")
        focus = inputs.get("focus_priority", "Deep Work")
        prompt = (
            f"Create an optimal daily timeblocked schedule for the working window {work_hours}.\n"
            f"Primary focus: {focus}\n"
            f"Tasks & commitments:\n{tasks}\n\n"
            "Include dedicated Pomodoro intervals, cognitive micro-breaks, and end-of-day review."
        )

    elif tool_id == "translator":
        text = inputs.get("text", "")
        target_lang = inputs.get("target_language", "Spanish")
        tone = inputs.get("tone", "Natural")
        prompt = (
            f"Translate the following text to {target_lang} maintaining a {tone.lower()} tone:\n\n"
            f"\"{text}\"\n\n"
            "Provide: 1. Primary Translation, 2. Cultural / Idiomatic Nuances, 3. Pronunciation Guide (if relevant)."
        )

    elif tool_id == "quiz_generator":
        topic = inputs.get("topic", "Computer Science & AI")
        question_count = inputs.get("count", 5)
        difficulty = inputs.get("difficulty", "Medium")
        prompt = (
            f"Generate a {question_count}-question multiple choice retention quiz on '{topic}' at a {difficulty.lower()} level.\n\n"
            "For each question, provide 4 choices (A, B, C, D) and specify the correct answer with an insightful explanation."
        )

    else:
        topic = inputs.get("prompt", "") or inputs.get("topic", "")
        prompt = f"Perform tool generation for '{tool_id}' with instructions: {topic}"

    res = await ai_service.generate_response(prompt=prompt, system_instruction=sys_prompt, model=model)
    return {
        "tool_id": tool_id,
        "result": res["content"],
        "model": res.get("model", model),
        "is_live": res.get("is_live", True)
    }
