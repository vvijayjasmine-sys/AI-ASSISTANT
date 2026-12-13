from typing import List, Dict, Any, Optional
from app.services.ai_service import ai_service

class TaskService:
    """
    Task AI Assistant: Breaks complex tasks into subtasks, estimates completion time,
    and analyzes task priority matrix.
    """

    async def breakdown_task(
        self,
        task_title: str,
        task_description: Optional[str] = None,
        model: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """
        Uses AI to generate 3 to 6 logical sequential subtasks.
        """
        sys_prompt = (
            "You are the ChatVJ Task Engine. Given a task title and description, break it down into 3-5 concrete, actionable subtasks. "
            "Return ONLY a numbered list of subtask items without conversational filler."
        )
        prompt = f"Task: {task_title}\nDescription: {task_description or 'None'}\nGenerate actionable subtasks:"
        
        res = await ai_service.generate_response(prompt=prompt, system_instruction=sys_prompt, model=model)
        lines = res["content"].strip().split("\n")
        
        subtasks = []
        idx = 1
        for line in lines:
            cleaned = line.strip().lstrip("0123456789.-•*[]() ").strip()
            if cleaned and len(cleaned) > 3:
                subtasks.append({"id": idx, "title": cleaned, "completed": False})
                idx += 1
        
        if not subtasks:
            subtasks = [
                {"id": 1, "title": f"Plan requirements for {task_title[:20]}", "completed": False},
                {"id": 2, "title": "Execute core action items", "completed": False},
                {"id": 3, "title": "Review and verify quality", "completed": False}
            ]
        return subtasks

    async def prioritize_tasks(
        self,
        tasks_list: List[Dict[str, Any]],
        model: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Analyzes a list of tasks using the Eisenhower Matrix (Urgent/Important) and returns priority recommendations.
        """
        tasks_str = "\n".join(f"- ID {t.get('id')}: {t.get('title')} (Current: {t.get('priority')})" for t in tasks_list)
        sys_prompt = (
            "You are the ChatVJ Productivity Optimizer. Given a list of tasks, rank them using the Eisenhower Matrix. "
            "Provide a brief executive rationale and top 3 immediate focus items."
        )
        prompt = f"Tasks to prioritize:\n{tasks_str}\nRecommend focus order and priority matrix:"
        
        res = await ai_service.generate_response(prompt=prompt, system_instruction=sys_prompt, model=model)
        return {"recommendation": res["content"]}

task_service = TaskService()
