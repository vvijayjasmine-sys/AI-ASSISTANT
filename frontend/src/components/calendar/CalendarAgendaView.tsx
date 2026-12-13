import React from 'react';
import { CalendarEvent, CATEGORIES } from './types';
import {
  Clock,
  Video,
  MapPin,
  Users,
  Calendar as CalendarIcon,
  Plus,
  Edit2,
  Trash2,
  Download,
  Share2,
  CheckCircle2,
  ExternalLink
} from 'lucide-react';

interface CalendarAgendaViewProps {
  events: CalendarEvent[];
  searchQuery: string;
  onOpenCreate: (dateStr?: string) => void;
  onOpenEdit: (event: CalendarEvent) => void;
  onDeleteEvent: (id: string | number) => void;
  onOpenEventDetail: (event: CalendarEvent) => void;
  onJoinMeeting: (event: CalendarEvent) => void;
  onExportIcs: (event: CalendarEvent) => void;
}

export default function CalendarAgendaView({
  events,
  searchQuery,
  onOpenCreate,
  onOpenEdit,
  onDeleteEvent,
  onOpenEventDetail,
  onJoinMeeting,
  onExportIcs
}: CalendarAgendaViewProps) {
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  // Group events
  const todayEvents: CalendarEvent[] = [];
  const tomorrowEvents: CalendarEvent[] = [];
  const thisWeekEvents: CalendarEvent[] = [];
  const futureEvents: CalendarEvent[] = [];
  const pastEvents: CalendarEvent[] = [];

  const endOfWeek = new Date(now);
  endOfWeek.setDate(now.getDate() + (6 - now.getDay()));
  const endOfWeekStr = endOfWeek.toISOString().split('T')[0];

  const sortedEvents = [...events].sort(
    (a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime()
  );

  sortedEvents.forEach(e => {
    const dateOnly = e.start_time?.split('T')[0] || '';
    const eventEndDate = new Date(e.end_time);

    if (eventEndDate < now && dateOnly < todayStr) {
      pastEvents.push(e);
    } else if (dateOnly === todayStr) {
      todayEvents.push(e);
    } else if (dateOnly === tomorrowStr) {
      tomorrowEvents.push(e);
    } else if (dateOnly <= endOfWeekStr) {
      thisWeekEvents.push(e);
    } else {
      futureEvents.push(e);
    }
  });

  const getStatusBadge = (event: CalendarEvent) => {
    const s = new Date(event.start_time);
    const e = new Date(event.end_time);

    if (now >= s && now <= e) {
      return {
        label: 'Live Now',
        color: '#EF4444',
        bg: 'rgba(239, 68, 68, 0.12)',
        isLive: true
      };
    }
    if (now > e) {
      return {
        label: 'Completed',
        color: 'var(--text-dim)',
        bg: 'var(--bg-subtle)',
        isLive: false
      };
    }
    const diffMins = Math.round((s.getTime() - now.getTime()) / 60000);
    if (diffMins > 0 && diffMins <= 60) {
      return {
        label: `In ${diffMins}m`,
        color: 'var(--primary)',
        bg: 'var(--primary-light)',
        isLive: false
      };
    }
    return null;
  };

  const renderSection = (title: string, items: CalendarEvent[], isHighlighted = false) => {
    if (items.length === 0) return null;

    return (
      <div style={{ marginBottom: '1.75rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginBottom: '0.85rem',
            paddingBottom: '0.4rem',
            borderBottom: '1px solid var(--border-light)'
          }}
        >
          <h3
            style={{
              fontSize: '1rem',
              fontWeight: 800,
              color: isHighlighted ? 'var(--primary)' : 'var(--text-main)',
              margin: 0
            }}
          >
            {title}
          </h3>
          <span
            style={{
              fontSize: '0.7rem',
              fontWeight: 700,
              padding: '0.1rem 0.45rem',
              borderRadius: '9999px',
              backgroundColor: isHighlighted ? 'var(--primary-light)' : 'var(--bg-subtle)',
              color: isHighlighted ? 'var(--primary)' : 'var(--text-muted)'
            }}
          >
            {items.length}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {items.map(event => {
            const s = new Date(event.start_time);
            const e = new Date(event.end_time);
            const status = getStatusBadge(event);
            const isVirtual =
              event.location?.toLowerCase().includes('room') ||
              event.location?.toLowerCase().includes('meet') ||
              event.location?.toLowerCase().includes('virtual');

            const attendeesList = Array.isArray(event.attendees)
              ? event.attendees
              : (event.attendees || '').split(',').map(a => a.trim()).filter(Boolean);

            return (
              <div
                key={event.id}
                onClick={() => onOpenEventDetail(event)}
                style={{
                  backgroundColor: 'var(--bg-card)',
                  border: `1px solid var(--border-light)`,
                  borderLeft: `4px solid ${event.color || 'var(--primary)'}`,
                  borderRadius: '1rem',
                  padding: '1rem 1.25rem',
                  boxShadow: 'var(--shadow-sm)',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1rem',
                  transition: 'all 0.15s ease'
                }}
              >
                {/* Left: Date Badge & Details */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div
                    style={{
                      width: '46px',
                      height: '48px',
                      borderRadius: '0.65rem',
                      backgroundColor: 'var(--bg-subtle)',
                      border: '1px solid var(--border-light)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <span style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                      {s.toLocaleDateString('en-US', { weekday: 'short' })}
                    </span>
                    <span style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-main)', lineHeight: 1 }}>
                      {s.getDate()}
                    </span>
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                        {event.title}
                      </h4>
                      {status && (
                        <span
                          style={{
                            fontSize: '0.65rem',
                            fontWeight: 700,
                            padding: '0.15rem 0.45rem',
                            borderRadius: '0.35rem',
                            backgroundColor: status.bg,
                            color: status.color,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.25rem'
                          }}
                        >
                          {status.isLive && (
                            <span
                              style={{
                                width: '5px',
                                height: '5px',
                                borderRadius: '50%',
                                backgroundColor: '#EF4444',
                                animation: 'pulseDot 1.5s infinite'
                              }}
                            />
                          )}
                          {status.label}
                        </span>
                      )}
                      <span
                        style={{
                          fontSize: '0.65rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          padding: '0.1rem 0.4rem',
                          borderRadius: '0.3rem',
                          backgroundColor: event.color ? `${event.color}18` : 'var(--primary-light)',
                          color: event.color || 'var(--primary)'
                        }}
                      >
                        {event.category || 'Work'}
                      </span>
                    </div>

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

                {/* Right: Quick Action Controls */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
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
                      onExportIcs(event);
                    }}
                    className="action-icon-btn"
                    style={{ width: '32px', height: '32px' }}
                    title="Export .ics calendar file"
                  >
                    <Download size={13} />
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
          })}
        </div>
      </div>
    );
  };

  const hasAnyItems =
    todayEvents.length > 0 ||
    tomorrowEvents.length > 0 ||
    thisWeekEvents.length > 0 ||
    futureEvents.length > 0 ||
    pastEvents.length > 0;

  return (
    <div
      style={{
        flex: 1,
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border-light)',
        borderRadius: '1.25rem',
        padding: '1.5rem',
        boxShadow: 'var(--shadow-sm)',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {hasAnyItems ? (
        <>
          {renderSection('📍 Today', todayEvents, true)}
          {renderSection('🌅 Tomorrow', tomorrowEvents)}
          {renderSection('📅 Later This Week', thisWeekEvents)}
          {renderSection('🚀 Upcoming Meetings & Sprints', futureEvents)}
          {renderSection('📁 Past Events', pastEvents)}
        </>
      ) : (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '3rem 1rem',
            textAlign: 'center'
          }}
        >
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '1.25rem',
              backgroundColor: 'var(--primary-light)',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1rem'
            }}
          >
            <CalendarIcon size={32} />
          </div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.35rem' }}>
            {searchQuery ? 'No matching meetings found' : 'No upcoming meetings scheduled'}
          </h3>
          <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', maxWidth: '400px', marginBottom: '1.25rem' }}>
            {searchQuery
              ? `No events matched your search query "${searchQuery}". Try a different keyword or reset filters.`
              : 'Keep your team and workflow synchronized by scheduling your next meeting or focus session.'}
          </p>
          <button
            onClick={() => onOpenCreate()}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.55rem 1.25rem',
              backgroundColor: 'var(--primary)',
              color: 'white',
              border: 'none',
              borderRadius: '0.75rem',
              fontWeight: 700,
              fontSize: '0.85rem',
              cursor: 'pointer',
              boxShadow: '0 4px 12px var(--primary-glow)'
            }}
          >
            <Plus size={16} />
            <span>Schedule First Event</span>
          </button>
        </div>
      )}
    </div>
  );
}
