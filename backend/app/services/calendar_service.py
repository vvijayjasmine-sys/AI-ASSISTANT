from datetime import datetime, timedelta
import json
import re
from typing import List, Dict, Any, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, or_
from app.models.event import CalendarEvent
from app.services.ai_service import ai_service

class CalendarService:
    """
    Calendar and scheduling intelligence for ChatVJ.
    Handles conflict detection, availability analysis, and event normalization.
    """

    async def check_conflicts(
        self,
        session: AsyncSession,
        user_id: int,
        start_time: datetime,
        end_time: datetime,
        exclude_event_id: Optional[int] = None
    ) -> List[CalendarEvent]:
        """
        Returns any existing events that overlap with the proposed [start_time, end_time].
        """
        query = select(CalendarEvent).where(
            and_(
                CalendarEvent.user_id == user_id,
                or_(
                    and_(CalendarEvent.start_time <= start_time, CalendarEvent.end_time > start_time),
                    and_(CalendarEvent.start_time < end_time, CalendarEvent.end_time >= end_time),
                    and_(CalendarEvent.start_time >= start_time, CalendarEvent.end_time <= end_time)
                )
            )
        )
        if exclude_event_id:
            query = query.where(CalendarEvent.id != exclude_event_id)

        res = await session.execute(query)
        return list(res.scalars().all())

    async def find_available_slots(
        self,
        session: AsyncSession,
        user_id: int,
        date: datetime,
        duration_minutes: int = 30
    ) -> List[Dict[str, Any]]:
        """
        Finds free time slots on a given day between 9 AM and 6 PM.
        """
        day_start = date.replace(hour=9, minute=0, second=0, microsecond=0)
        day_end = date.replace(hour=18, minute=0, second=0, microsecond=0)

        query = select(CalendarEvent).where(
            and_(
                CalendarEvent.user_id == user_id,
                CalendarEvent.start_time >= day_start,
                CalendarEvent.start_time < day_end
            )
        ).order_by(CalendarEvent.start_time.asc())

        res = await session.execute(query)
        events = list(res.scalars().all())

        free_slots = []
        current_cursor = day_start

        for event in events:
            if event.start_time > current_cursor:
                gap_minutes = (event.start_time - current_cursor).total_seconds() / 60
                if gap_minutes >= duration_minutes:
                    free_slots.append({
                        "start": current_cursor.strftime("%I:%M %p"),
                        "end": (current_cursor + timedelta(minutes=duration_minutes)).strftime("%I:%M %p"),
                        "duration": duration_minutes
                    })
            if event.end_time > current_cursor:
                current_cursor = event.end_time

        if (day_end - current_cursor).total_seconds() / 60 >= duration_minutes:
            free_slots.append({
                "start": current_cursor.strftime("%I:%M %p"),
                "end": (current_cursor + timedelta(minutes=duration_minutes)).strftime("%I:%M %p"),
                "duration": duration_minutes
            })

        return free_slots

    async def parse_and_schedule_with_ai(
        self,
        session: AsyncSession,
        user_id: int,
        prompt: str,
        model: Optional[str] = "gemini-flash-latest"
    ) -> Dict[str, Any]:
        """
        Parses natural language scheduling requests using Gemini AI, detects conflicts,
        and saves the event to the database.
        """
        now = datetime.now()
        current_date_str = now.strftime("%Y-%m-%d %H:%M:%S")

        sys_prompt = (
            f"You are the ChatVJ Smart Scheduler Agent. Current datetime is {current_date_str}. "
            "Extract calendar meeting details from user prompt into strict JSON format:\n"
            "{\n"
            '  "title": "Meeting Title",\n'
            '  "start_time": "YYYY-MM-DDTHH:MM:SS",\n'
            '  "end_time": "YYYY-MM-DDTHH:MM:SS",\n'
            '  "location": "ChatVJ Virtual Room",\n'
            '  "attendees": ["email or name"],\n'
            '  "color": "#7C4DFF",\n'
            '  "description": "Brief description"\n'
            "}\n"
            "Default duration is 45 minutes if not specified. Output ONLY raw JSON."
        )

        res = await ai_service.generate_response(prompt=prompt, system_instruction=sys_prompt, model=model)
        content = res["content"].strip()

        # Extract JSON using regex
        json_match = re.search(r'\{.*\}', content, re.DOTALL)
        if json_match:
            try:
                data = json.loads(json_match.group(0))
            except Exception:
                data = {}
        else:
            data = {}

        title = data.get("title", "Scheduled AI Meeting")
        try:
            start_time = datetime.fromisoformat(data.get("start_time", ""))
        except Exception:
            start_time = now + timedelta(days=1, hours=2)
            start_time = start_time.replace(minute=0, second=0, microsecond=0)

        try:
            end_time = datetime.fromisoformat(data.get("end_time", ""))
        except Exception:
            end_time = start_time + timedelta(minutes=45)

        location = data.get("location", "ChatVJ Virtual Room")
        attendees = data.get("attendees", ["team@chatvj.ai"])
        if isinstance(attendees, str):
            attendees = [attendees]
        color = data.get("color", "#7C4DFF")
        description = data.get("description", f"Scheduled via ChatVJ: {prompt}")

        # Conflict check
        conflicts = await self.check_conflicts(session, user_id, start_time, end_time)

        # Create event
        new_event = CalendarEvent(
            user_id=user_id,
            title=title,
            description=description,
            start_time=start_time,
            end_time=end_time,
            all_day=False,
            color=color,
            location=location,
            attendees=attendees,
            reminder_minutes=15,
            recurrence="none"
        )
        session.add(new_event)
        await session.commit()
        await session.refresh(new_event)

        return {
            "event": {
                "id": new_event.id,
                "title": new_event.title,
                "description": new_event.description,
                "start_time": new_event.start_time.isoformat(),
                "end_time": new_event.end_time.isoformat(),
                "location": new_event.location,
                "attendees": new_event.attendees,
                "color": new_event.color
            },
            "has_conflicts": len(conflicts) > 0,
            "conflicts": [
                {"id": c.id, "title": c.title, "start_time": c.start_time.isoformat()}
                for c in conflicts
            ],
            "briefing": f"Scheduled **{title}** for {start_time.strftime('%A, %b %d at %I:%M %p')}. " +
                        (f"⚠️ Notice: Overlaps with {len(conflicts)} existing events." if conflicts else "✅ Zero conflicts detected.")
        }

calendar_service = CalendarService()
