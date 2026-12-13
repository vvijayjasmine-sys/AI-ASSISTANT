import React, { useRef, useEffect } from 'react';
import { CalendarEvent, CATEGORIES } from './types';
import { Video, Clock, MapPin, Users } from 'lucide-react';

interface CalendarWeekViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  onOpenCreate: (dateStr?: string, startTime?: string) => void;
  onOpenEventDetail: (event: CalendarEvent) => void;
}

export default function CalendarWeekView({
  currentDate,
  events,
  onOpenCreate,
  onOpenEventDetail
}: CalendarWeekViewProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Calculate the 7 days of the current week (Sunday to Saturday)
  const startOfWeek = new Date(currentDate);
  const dayOfWeek = startOfWeek.getDay();
  startOfWeek.setDate(startOfWeek.getDate() - dayOfWeek);

  const weekDays = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(startOfWeek);
    d.setDate(d.getDate() + i);
    weekDays.push(d);
  }

  // Hours to display (7 AM to 10 PM = 16 hours)
  const START_HOUR = 7;
  const END_HOUR = 22;
  const HOUR_HEIGHT = 64; // px per hour

  const hoursArray: number[] = [];
  for (let h = START_HOUR; h <= END_HOUR; h++) {
    hoursArray.push(h);
  }

  // Auto-scroll to 9 AM on initial load
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 2 * HOUR_HEIGHT; // scroll to ~9 AM
    }
  }, []);

  const today = new Date();
  const currentHour = today.getHours();
  const currentMin = today.getMinutes();

  const isTodayInWeek = weekDays.some(
    d =>
      d.getDate() === today.getDate() &&
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear()
  );

  const currentTimeTop =
    (currentHour - START_HOUR) * HOUR_HEIGHT + (currentMin / 60) * HOUR_HEIGHT;

  // Format date helper
  const formatDateKey = (d: Date) => {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const getEventsForDay = (d: Date) => {
    const dayStr = formatDateKey(d);
    return events.filter(e => e.start_time?.startsWith(dayStr));
  };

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
        flexDirection: 'column',
        height: '740px'
      }}
    >
      {/* 7-Day Header */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '60px repeat(7, 1fr)',
          backgroundColor: 'var(--bg-subtle)',
          borderBottom: '1px solid var(--border-light)',
          textAlign: 'center',
          fontWeight: 700,
          fontSize: '0.775rem',
          color: 'var(--text-muted)'
        }}
      >
        <div style={{ padding: '0.75rem 0', borderRight: '1px solid var(--border-light)' }}>
          GMT
        </div>

        {weekDays.map((d, idx) => {
          const isDayToday =
            d.getDate() === today.getDate() &&
            d.getMonth() === today.getMonth() &&
            d.getFullYear() === today.getFullYear();

          return (
            <div
              key={idx}
              style={{
                padding: '0.6rem 0.25rem',
                borderRight: idx < 6 ? '1px solid var(--border-light)' : 'none',
                backgroundColor: isDayToday ? 'var(--primary-subtle)' : 'transparent',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.15rem'
              }}
            >
              <span style={{ fontSize: '0.7rem', color: isDayToday ? 'var(--primary)' : 'var(--text-dim)' }}>
                {d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase()}
              </span>
              <span
                style={{
                  fontSize: '0.9rem',
                  fontWeight: isDayToday ? 800 : 700,
                  color: isDayToday ? 'white' : 'var(--text-main)',
                  backgroundColor: isDayToday ? 'var(--primary)' : 'transparent',
                  width: '26px',
                  height: '26px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: isDayToday ? '0 2px 8px var(--primary-glow)' : 'none'
                }}
              >
                {d.getDate()}
              </span>
            </div>
          );
        })}
      </div>

      {/* Hourly Grid Scrollable Body */}
      <div
        ref={scrollContainerRef}
        style={{
          flex: 1,
          overflowY: 'auto',
          position: 'relative'
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '60px repeat(7, 1fr)',
            position: 'relative',
            minHeight: `${hoursArray.length * HOUR_HEIGHT}px`
          }}
        >
          {/* Time Gutter Column */}
          <div
            style={{
              borderRight: '1px solid var(--border-light)',
              backgroundColor: 'var(--bg-subtle)'
            }}
          >
            {hoursArray.map(h => {
              const displayHour = h % 12 === 0 ? 12 : h % 12;
              const ampm = h < 12 ? 'AM' : 'PM';
              return (
                <div
                  key={h}
                  style={{
                    height: `${HOUR_HEIGHT}px`,
                    padding: '0.35rem 0.5rem 0 0',
                    textAlign: 'right',
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    color: 'var(--text-dim)',
                    borderBottom: '1px solid var(--border-light)'
                  }}
                >
                  {displayHour} {ampm}
                </div>
              );
            })}
          </div>

          {/* 7 Day Columns */}
          {weekDays.map((d, colIdx) => {
            const dayEvents = getEventsForDay(d);
            const dateStr = formatDateKey(d);
            const isColToday =
              d.getDate() === today.getDate() &&
              d.getMonth() === today.getMonth() &&
              d.getFullYear() === today.getFullYear();

            return (
              <div
                key={colIdx}
                style={{
                  position: 'relative',
                  borderRight: colIdx < 6 ? '1px solid var(--border-light)' : 'none',
                  backgroundColor: isColToday ? 'rgba(124, 58, 237, 0.015)' : 'transparent'
                }}
              >
                {/* Horizontal Hour Lines (Clickable slots) */}
                {hoursArray.map(h => (
                  <div
                    key={h}
                    onClick={() => {
                      const timeStr = `${String(h).padStart(2, '0')}:00`;
                      onOpenCreate(dateStr, timeStr);
                    }}
                    style={{
                      height: `${HOUR_HEIGHT}px`,
                      borderBottom: '1px solid var(--border-light)',
                      cursor: 'pointer',
                      transition: 'background 0.12s ease'
                    }}
                    className="week-hour-slot"
                    title={`Click to schedule on ${d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} at ${h % 12 === 0 ? 12 : h % 12}:00 ${h < 12 ? 'AM' : 'PM'}`}
                  />
                ))}

                {/* Current Time Indicator for Today Column */}
                {isColToday && currentTimeTop >= 0 && currentTimeTop <= hoursArray.length * HOUR_HEIGHT && (
                  <div
                    style={{
                      position: 'absolute',
                      top: `${currentTimeTop}px`,
                      left: 0,
                      right: 0,
                      height: '2px',
                      backgroundColor: '#EF4444',
                      zIndex: 10,
                      pointerEvents: 'none'
                    }}
                  >
                    <div
                      style={{
                        position: 'absolute',
                        left: '-4px',
                        top: '-4px',
                        width: '10px',
                        height: '10px',
                        borderRadius: '50%',
                        backgroundColor: '#EF4444'
                      }}
                    />
                  </div>
                )}

                {/* Event Blocks */}
                {dayEvents.map(event => {
                  const s = new Date(event.start_time);
                  const e = new Date(event.end_time);

                  const sHour = s.getHours() + s.getMinutes() / 60;
                  const eHour = e.getHours() + e.getMinutes() / 60;
                  const durationHrs = Math.max(0.4, eHour - sHour);

                  const topPx = (sHour - START_HOUR) * HOUR_HEIGHT;
                  const heightPx = Math.max(28, durationHrs * HOUR_HEIGHT);

                  if (topPx < 0 || topPx > hoursArray.length * HOUR_HEIGHT) return null;

                  const isVirtual = event.location?.toLowerCase().includes('room') || event.location?.toLowerCase().includes('meet') || event.location?.toLowerCase().includes('virtual');

                  return (
                    <div
                      key={event.id}
                      onClick={e => {
                        e.stopPropagation();
                        onOpenEventDetail(event);
                      }}
                      style={{
                        position: 'absolute',
                        top: `${topPx}px`,
                        left: '4px',
                        right: '4px',
                        height: `${heightPx - 4}px`,
                        backgroundColor: event.color || 'var(--primary)',
                        color: 'white',
                        borderRadius: '0.5rem',
                        padding: '0.35rem 0.5rem',
                        fontSize: '0.725rem',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                        cursor: 'pointer',
                        overflow: 'hidden',
                        zIndex: 5,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        transition: 'transform 0.12s ease, box-shadow 0.12s ease'
                      }}
                      title={`${event.title} (${s.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${e.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`}
                    >
                      <div>
                        <div style={{ fontWeight: 800, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', lineHeight: 1.2 }}>
                          {event.title}
                        </div>
                        <div style={{ fontSize: '0.65rem', opacity: 0.85, fontWeight: 500, marginTop: '2px' }}>
                          {s.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} - {e.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                        </div>
                      </div>

                      {heightPx > 45 && (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.625rem', opacity: 0.9 }}>
                          {isVirtual ? (
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                              <Video size={10} /> Room
                            </span>
                          ) : (
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {event.location || 'Meeting'}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
