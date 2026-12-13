import React from 'react';
import { CalendarEvent, CATEGORIES } from './types';
import {
  Clock,
  Video,
  MapPin,
  Users,
  Plus,
  Sparkles,
  Edit2,
  Trash2,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';

interface CalendarDayViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  onOpenCreate: (dateStr?: string, startTime?: string) => void;
  onOpenEdit: (event: CalendarEvent) => void;
  onDeleteEvent: (id: string | number) => void;
  onOpenEventDetail: (event: CalendarEvent) => void;
  onJoinMeeting: (event: CalendarEvent) => void;
}

export default function CalendarDayView({
  currentDate,
  events,
  onOpenCreate,
  onOpenEdit,
  onDeleteEvent,
  onOpenEventDetail,
  onJoinMeeting
}: CalendarDayViewProps) {
  const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;
  const dayEvents = events
    .filter(e => e.start_time?.startsWith(dateStr))
    .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime());

  // Hours: 7 AM to 10 PM
  const START_HOUR = 7;
  const END_HOUR = 22;
  const hoursArray = [];
  for (let h = START_HOUR; h <= END_HOUR; h++) {
    hoursArray.push(h);
  }

  // Calculate total scheduled hours
  let totalMinutes = 0;
  dayEvents.forEach(e => {
    const s = new Date(e.start_time).getTime();
    const end = new Date(e.end_time).getTime();
    totalMinutes += Math.max(15, (end - s) / 60000);
  });
  const totalHours = (totalMinutes / 60).toFixed(1);

  // Check for any conflicts today
  const hasConflictToday = dayEvents.some((e1, i) =>
    dayEvents.some((e2, j) => {
      if (i === j) return false;
      return (
        (e1.start_time >= e2.start_time && e1.start_time < e2.end_time) ||
        (e1.end_time > e2.start_time && e1.end_time <= e2.end_time)
      );
    })
  );

  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: '1.25rem'
      }}
    >
      {/* Day Executive Summary Banner */}
      <div
        style={{
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-light)',
          borderRadius: '1.25rem',
          padding: '1.25rem 1.5rem',
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <Sparkles size={16} color="var(--primary)" />
            <span style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--primary)' }}>
              AI Daily Executive Briefing
            </span>
          </div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 0.25rem 0' }}>
            {currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </h3>
          <div style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
            {dayEvents.length === 0
              ? '✨ Zero meetings scheduled today. Enjoy focused uninterrupted deep work time!'
              : `You have ${dayEvents.length} meeting${dayEvents.length > 1 ? 's' : ''} scheduled totaling ~${totalHours} hours. ${dayEvents[0] ? `First session starts at ${new Date(dayEvents[0].start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.` : ''}`}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <div
            style={{
              padding: '0.5rem 0.85rem',
              borderRadius: '0.75rem',
              backgroundColor: 'var(--bg-subtle)',
              border: '1px solid var(--border-light)',
              textAlign: 'center'
            }}
          >
            <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--primary)' }}>
              {dayEvents.length}
            </div>
            <div style={{ fontSize: '0.675rem', color: 'var(--text-dim)', fontWeight: 600 }}>
              Meetings
            </div>
          </div>

          <div
            style={{
              padding: '0.5rem 0.85rem',
              borderRadius: '0.75rem',
              backgroundColor: 'var(--bg-subtle)',
              border: '1px solid var(--border-light)',
              textAlign: 'center'
            }}
          >
            <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#10B981' }}>
              {totalHours}h
            </div>
            <div style={{ fontSize: '0.675rem', color: 'var(--text-dim)', fontWeight: 600 }}>
              Duration
            </div>
          </div>
        </div>
      </div>

      {/* Conflict Warning if any */}
      {hasConflictToday && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.85rem 1.25rem',
            backgroundColor: 'rgba(245, 158, 11, 0.12)',
            border: '1px solid #F59E0B',
            borderRadius: '1rem',
            color: '#D97706',
            fontSize: '0.85rem'
          }}
        >
          <AlertTriangle size={18} style={{ flexShrink: 0 }} />
          <div>
            <strong>Schedule Overlap Detected:</strong> You have overlapping meetings scheduled today. Consider rescheduling one of them to maintain focused flow.
          </div>
        </div>
      )}

      {/* Hourly Timeline Card */}
      <div
        style={{
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-light)',
          borderRadius: '1.25rem',
          padding: '1.25rem',
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem'
        }}
      >
        {hoursArray.map(h => {
          const displayHour = h % 12 === 0 ? 12 : h % 12;
          const ampm = h < 12 ? 'AM' : 'PM';
          const hourStr = String(h).padStart(2, '0');

          // Events starting in this hour (e.g. 14:00 - 14:59)
          const eventsInHour = dayEvents.filter(e => {
            const sHour = new Date(e.start_time).getHours();
            return sHour === h;
          });

          return (
            <div
              key={h}
              style={{
                display: 'grid',
                gridTemplateColumns: '70px 1fr',
                gap: '1rem',
                alignItems: 'flex-start',
                paddingBottom: '0.75rem',
                borderBottom: '1px solid var(--border-light)',
                minHeight: '60px'
              }}
            >
              {/* Time Label */}
              <div
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  color: 'var(--text-muted)',
                  paddingTop: '0.2rem'
                }}
              >
                {displayHour}:00 {ampm}
              </div>

              {/* Slot Content */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {eventsInHour.length > 0 ? (
                  eventsInHour.map(event => {
                    const s = new Date(event.start_time);
                    const e = new Date(event.end_time);
                    const isVirtual = event.location?.toLowerCase().includes('room') || event.location?.toLowerCase().includes('meet') || event.location?.toLowerCase().includes('virtual');
                    const attendeesList = Array.isArray(event.attendees)
                      ? event.attendees
                      : (event.attendees || '').split(',').map(a => a.trim()).filter(Boolean);

                    return (
                      <div
                        key={event.id}
                        onClick={() => onOpenEventDetail(event)}
                        style={{
                          backgroundColor: 'var(--bg-subtle)',
                          border: `1.5px solid ${event.color || 'var(--primary)'}`,
                          borderRadius: '1rem',
                          padding: '1rem 1.25rem',
                          cursor: 'pointer',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '0.75rem',
                          boxShadow: 'var(--shadow-xs)',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem' }}>
                          <div
                            style={{
                              width: '12px',
                              height: '12px',
                              borderRadius: '50%',
                              backgroundColor: event.color || 'var(--primary)',
                              marginTop: '5px',
                              flexShrink: 0
                            }}
                          />
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                              <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                                {event.title}
                              </h4>
                              <span
                                style={{
                                  fontSize: '0.65rem',
                                  fontWeight: 700,
                                  textTransform: 'uppercase',
                                  padding: '0.15rem 0.45rem',
                                  borderRadius: '0.35rem',
                                  backgroundColor: event.color ? `${event.color}20` : 'var(--primary-light)',
                                  color: event.color || 'var(--primary)'
                                }}
                              >
                                {event.category || 'Work'}
                              </span>
                            </div>

                            {event.description && (
                              <div style={{ fontSize: '0.775rem', color: 'var(--text-muted)', marginBottom: '0.4rem', maxWidth: '500px' }}>
                                {event.description}
                              </div>
                            )}

                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)', flexWrap: 'wrap' }}>
                              <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontWeight: 600 }}>
                                <Clock size={13} color="var(--primary)" />
                                {s.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} – {e.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>

                              {event.location && (
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                  {isVirtual ? <Video size={13} color="#3B82F6" /> : <MapPin size={13} />}
                                  {event.location}
                                </span>
                              )}

                              {attendeesList.length > 0 && (
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                  <Users size={13} />
                                  {attendeesList.length} attendee{attendeesList.length > 1 ? 's' : ''}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <button
                            onClick={e => {
                              e.stopPropagation();
                              onJoinMeeting(event);
                            }}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.35rem',
                              padding: '0.45rem 0.85rem',
                              backgroundColor: 'var(--primary)',
                              color: 'white',
                              border: 'none',
                              borderRadius: '0.6rem',
                              fontSize: '0.775rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              boxShadow: '0 2px 8px var(--primary-glow)'
                            }}
                          >
                            <Video size={13} />
                            <span>Join</span>
                          </button>

                          <button
                            onClick={e => {
                              e.stopPropagation();
                              onOpenEdit(event);
                            }}
                            className="action-icon-btn"
                            style={{ width: '32px', height: '32px' }}
                            title="Edit Event"
                          >
                            <Edit2 size={13} />
                          </button>

                          <button
                            onClick={e => {
                              e.stopPropagation();
                              onDeleteEvent(event.id);
                            }}
                            className="action-icon-btn"
                            style={{ width: '32px', height: '32px', color: 'var(--danger)' }}
                            title="Delete Event"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <button
                    onClick={() => onOpenCreate(dateStr, `${hourStr}:00`)}
                    style={{
                      width: '100%',
                      padding: '0.5rem 0.75rem',
                      borderRadius: '0.65rem',
                      border: '1px dashed var(--border-light)',
                      backgroundColor: 'transparent',
                      color: 'var(--text-dim)',
                      fontSize: '0.775rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      transition: 'all 0.12s ease',
                      textAlign: 'left'
                    }}
                    className="day-empty-slot"
                  >
                    <Plus size={14} />
                    <span>Free slot — Click to schedule at {displayHour}:00 {ampm}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
