import React from 'react';
import { CalendarEvent, CATEGORIES } from './types';
import { Video, MapPin, Plus } from 'lucide-react';

interface CalendarMonthViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  onOpenCreate: (dateStr?: string) => void;
  onOpenEventDetail: (event: CalendarEvent) => void;
}

export default function CalendarMonthView({
  currentDate,
  events,
  onOpenCreate,
  onOpenEventDetail
}: CalendarMonthViewProps) {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();

  // Create grid cells including previous and next month filler days
  const gridCells = [];

  // Previous month trailing days
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    gridCells.push({
      day: prevMonthDays - i,
      monthOffset: -1,
      isCurrentMonth: false
    });
  }

  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    gridCells.push({
      day: d,
      monthOffset: 0,
      isCurrentMonth: true
    });
  }

  // Next month leading days to complete full 35 or 42 grid
  const remainingCells = (7 - (gridCells.length % 7)) % 7;
  for (let d = 1; d <= remainingCells; d++) {
    gridCells.push({
      day: d,
      monthOffset: 1,
      isCurrentMonth: false
    });
  }

  const getEventsForCell = (cell: { day: number; monthOffset: number; isCurrentMonth: boolean }) => {
    let targetYear = year;
    let targetMonth = month + cell.monthOffset;

    if (targetMonth < 0) {
      targetMonth = 11;
      targetYear -= 1;
    } else if (targetMonth > 11) {
      targetMonth = 0;
      targetYear += 1;
    }

    const dayStr = `${targetYear}-${String(targetMonth + 1).padStart(2, '0')}-${String(cell.day).padStart(2, '0')}`;
    return events.filter(e => e.start_time?.startsWith(dayStr));
  };

  const getCellDateStr = (cell: { day: number; monthOffset: number; isCurrentMonth: boolean }) => {
    let targetYear = year;
    let targetMonth = month + cell.monthOffset;

    if (targetMonth < 0) {
      targetMonth = 11;
      targetYear -= 1;
    } else if (targetMonth > 11) {
      targetMonth = 0;
      targetYear += 1;
    }

    return `${targetYear}-${String(targetMonth + 1).padStart(2, '0')}-${String(cell.day).padStart(2, '0')}`;
  };

  const today = new Date();

  return (
    <div
      style={{
        flex: 1,
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border-light)',
        borderRadius: '1.25rem',
        overflow: 'hidden',
        boxShadow: 'var(--shadow-sm)',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {/* Days of Week Header */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          backgroundColor: 'var(--bg-subtle)',
          borderBottom: '1px solid var(--border-light)',
          textAlign: 'center',
          fontWeight: 700,
          fontSize: '0.775rem',
          color: 'var(--text-muted)',
          padding: '0.75rem 0'
        }}
      >
        <div>SUN</div>
        <div>MON</div>
        <div>TUE</div>
        <div>WED</div>
        <div>THU</div>
        <div>FRI</div>
        <div>SAT</div>
      </div>

      {/* Month Days Grid Cells */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          flex: 1
        }}
      >
        {gridCells.map((cell, idx) => {
          const cellEvents = getEventsForCell(cell);
          const isToday =
            cell.isCurrentMonth &&
            cell.day === today.getDate() &&
            month === today.getMonth() &&
            year === today.getFullYear();

          const cellDateStr = getCellDateStr(cell);

          return (
            <div
              key={`cell-${idx}`}
              onClick={() => onOpenCreate(cellDateStr)}
              style={{
                minHeight: '120px',
                padding: '0.5rem',
                borderBottom: '1px solid var(--border-light)',
                borderRight: (idx + 1) % 7 !== 0 ? '1px solid var(--border-light)' : 'none',
                backgroundColor: isToday
                  ? 'var(--primary-subtle)'
                  : !cell.isCurrentMonth
                  ? 'rgba(0,0,0,0.02)'
                  : 'var(--bg-card)',
                opacity: cell.isCurrentMonth ? 1 : 0.45,
                cursor: 'pointer',
                transition: 'background 0.15s ease',
                display: 'flex',
                flexDirection: 'column',
                position: 'relative'
              }}
              className="calendar-month-cell"
            >
              {/* Day Number and Event Counter */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '0.4rem'
                }}
              >
                <span
                  style={{
                    fontSize: '0.825rem',
                    fontWeight: isToday ? 800 : 600,
                    color: isToday ? 'white' : 'var(--text-main)',
                    backgroundColor: isToday ? 'var(--primary)' : 'transparent',
                    width: '26px',
                    height: '26px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: isToday ? '0 2px 8px var(--primary-glow)' : 'none'
                  }}
                >
                  {cell.day}
                </span>

                {cellEvents.length > 0 && (
                  <span
                    style={{
                      fontSize: '0.675rem',
                      color: 'var(--text-muted)',
                      fontWeight: 700,
                      backgroundColor: 'var(--bg-subtle)',
                      padding: '0.1rem 0.4rem',
                      borderRadius: '0.35rem'
                    }}
                  >
                    {cellEvents.length}
                  </span>
                )}
              </div>

              {/* Event Chips List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', flex: 1 }}>
                {cellEvents.slice(0, 3).map(event => {
                  const eventTime = new Date(event.start_time).toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                    hour12: true
                  });
                  const isVirtual = event.location?.toLowerCase().includes('room') || event.location?.toLowerCase().includes('meet') || event.location?.toLowerCase().includes('virtual');

                  return (
                    <div
                      key={event.id}
                      onClick={e => {
                        e.stopPropagation();
                        onOpenEventDetail(event);
                      }}
                      style={{
                        padding: '0.25rem 0.45rem',
                        borderRadius: '0.4rem',
                        backgroundColor: event.color || 'var(--primary)',
                        color: 'white',
                        fontSize: '0.725rem',
                        fontWeight: 600,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                        cursor: 'pointer',
                        transition: 'transform 0.12s ease'
                      }}
                      title={`${eventTime} - ${event.title}`}
                    >
                      {isVirtual && <Video size={10} style={{ flexShrink: 0 }} />}
                      <span style={{ fontSize: '0.675rem', opacity: 0.85, fontWeight: 500, flexShrink: 0 }}>
                        {eventTime}
                      </span>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {event.title}
                      </span>
                    </div>
                  );
                })}

                {cellEvents.length > 3 && (
                  <div
                    style={{
                      fontSize: '0.675rem',
                      color: 'var(--primary)',
                      fontWeight: 700,
                      textAlign: 'center',
                      padding: '0.1rem 0'
                    }}
                  >
                    +{cellEvents.length - 3} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
