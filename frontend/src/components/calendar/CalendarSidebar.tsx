import React, { useState, useEffect } from 'react';
import { CalendarEvent, CATEGORIES, FreeSlot } from './types';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Video,
  Filter,
  Sparkles,
  Zap,
  Check,
  Users,
  Briefcase,
  Smile,
  AlertCircle,
  Activity
} from 'lucide-react';

interface CalendarSidebarProps {
  currentDate: Date;
  events: CalendarEvent[];
  selectedCategories: string[];
  onSelectDate: (date: Date) => void;
  onToggleCategory: (catId: string) => void;
  onSelectAllCategories: () => void;
  onOpenCreateWithSlot: (slot: { date: string; startTime: string; endTime: string; title?: string; category?: string }) => void;
  onJoinMeeting: (event: CalendarEvent) => void;
  onOpenAiSchedule: () => void;
}

export default function CalendarSidebar({
  currentDate,
  events,
  selectedCategories,
  onSelectDate,
  onToggleCategory,
  onSelectAllCategories,
  onOpenCreateWithSlot,
  onJoinMeeting,
  onOpenAiSchedule
}: CalendarSidebarProps) {
  const [miniDate, setMiniDate] = useState(new Date(currentDate));

  // Sync mini date with current date
  useEffect(() => {
    setMiniDate(new Date(currentDate));
  }, [currentDate]);

  // Mini Calendar grid calculation
  const miniYear = miniDate.getFullYear();
  const miniMonth = miniDate.getMonth();
  const firstDayIdx = new Date(miniYear, miniMonth, 1).getDay();
  const totalDays = new Date(miniYear, miniMonth + 1, 0).getDate();

  const miniDays = [];
  for (let i = 0; i < firstDayIdx; i++) {
    miniDays.push(null);
  }
  for (let d = 1; d <= totalDays; d++) {
    miniDays.push(d);
  }

  const handleMiniPrev = () => {
    setMiniDate(new Date(miniYear, miniMonth - 1, 1));
  };

  const handleMiniNext = () => {
    setMiniDate(new Date(miniYear, miniMonth + 1, 1));
  };

  // Find next upcoming meeting for the Live Countdown Widget
  const now = new Date();
  const sortedEvents = [...events].sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime());
  
  const nextMeeting = sortedEvents.find(e => {
    const end = new Date(e.end_time);
    return end > now;
  });

  const getMeetingStatus = (event: CalendarEvent) => {
    const s = new Date(event.start_time);
    const e = new Date(event.end_time);
    if (now >= s && now <= e) {
      return { label: 'Live Now', isLive: true };
    }
    const diffMins = Math.round((s.getTime() - now.getTime()) / 60000);
    if (diffMins < 60 && diffMins > 0) {
      return { label: `Starts in ${diffMins}m`, isLive: false };
    }
    if (diffMins >= 60 && diffMins < 1440) {
      const hrs = Math.floor(diffMins / 60);
      return { label: `Starts in ${hrs}h ${diffMins % 60}m`, isLive: false };
    }
    return { label: s.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }), isLive: false };
  };

  // Calculate Smart Free Slots for Today
  const calculateFreeSlots = (): FreeSlot[] => {
    const todayStr = currentDate.toISOString().split('T')[0];
    const todayEvents = events.filter(e => e.start_time?.startsWith(todayStr));
    
    // Default smart slots to check: 09:00, 11:00, 15:00, 16:30
    const candidateSlots = [
      { start: '10:00', end: '10:45', duration: 45, label: 'Morning Slot' },
      { start: '11:30', end: '12:15', duration: 45, label: 'Mid-day Slot' },
      { start: '15:30', end: '16:15', duration: 45, label: 'Afternoon Slot' },
      { start: '17:00', end: '17:45', duration: 45, label: 'Late Focus Slot' }
    ];

    const freeSlots: FreeSlot[] = [];
    for (const slot of candidateSlots) {
      const slotStartIso = `${todayStr}T${slot.start}:00`;
      const slotEndIso = `${todayStr}T${slot.end}:00`;

      const hasConflict = todayEvents.some(e => {
        return (
          (slotStartIso >= e.start_time && slotStartIso < e.end_time) ||
          (slotEndIso > e.start_time && slotEndIso <= e.end_time) ||
          (slotStartIso <= e.start_time && slotEndIso >= e.end_time)
        );
      });

      if (!hasConflict) {
        freeSlots.push({
          date: todayStr,
          startTime: slot.start,
          endTime: slot.end,
          durationMinutes: slot.duration,
          label: slot.label
        });
      }
      if (freeSlots.length >= 3) break;
    }
    return freeSlots;
  };

  const freeSlots = calculateFreeSlots();

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1.25rem',
        width: '280px',
        flexShrink: 0
      }}
    >
      {/* Mini Calendar Card */}
      <div
        style={{
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-light)',
          borderRadius: '1.15rem',
          padding: '1.15rem',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '0.85rem'
          }}
        >
          <span style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-main)' }}>
            {miniDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
          </span>
          <div style={{ display: 'flex', gap: '0.2rem' }}>
            <button
              onClick={handleMiniPrev}
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '0.4rem',
                border: '1px solid var(--border-light)',
                background: 'var(--bg-subtle)',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <ChevronLeft size={13} />
            </button>
            <button
              onClick={handleMiniNext}
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '0.4rem',
                border: '1px solid var(--border-light)',
                background: 'var(--bg-subtle)',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <ChevronRight size={13} />
            </button>
          </div>
        </div>

        {/* Weekday headers */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            textAlign: 'center',
            fontSize: '0.65rem',
            fontWeight: 700,
            color: 'var(--text-dim)',
            marginBottom: '0.4rem'
          }}
        >
          <div>S</div>
          <div>M</div>
          <div>T</div>
          <div>W</div>
          <div>T</div>
          <div>F</div>
          <div>S</div>
        </div>

        {/* Days Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px' }}>
          {miniDays.map((day, idx) => {
            if (day === null) {
              return <div key={`mini-empty-${idx}`} style={{ height: '26px' }} />;
            }
            const isToday =
              day === new Date().getDate() &&
              miniMonth === new Date().getMonth() &&
              miniYear === new Date().getFullYear();

            const isSelected =
              day === currentDate.getDate() &&
              miniMonth === currentDate.getMonth() &&
              miniYear === currentDate.getFullYear();

            const dayStr = `${miniYear}-${String(miniMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const hasEvents = events.some(e => e.start_time?.startsWith(dayStr));

            return (
              <button
                key={day}
                onClick={() => onSelectDate(new Date(miniYear, miniMonth, day))}
                style={{
                  height: '26px',
                  borderRadius: '0.45rem',
                  border: isSelected ? '1.5px solid var(--primary)' : 'none',
                  backgroundColor: isToday
                    ? 'var(--primary)'
                    : isSelected
                    ? 'var(--primary-light)'
                    : 'transparent',
                  color: isToday ? 'white' : isSelected ? 'var(--primary)' : 'var(--text-main)',
                  fontSize: '0.725rem',
                  fontWeight: isToday || isSelected ? 800 : 500,
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative'
                }}
              >
                {day}
                {hasEvents && !isToday && (
                  <span
                    style={{
                      position: 'absolute',
                      bottom: '2px',
                      width: '3.5px',
                      height: '3.5px',
                      borderRadius: '50%',
                      backgroundColor: isSelected ? 'var(--primary)' : 'var(--primary)'
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Next Up / Live Meeting Card */}
      {nextMeeting && (
        <div
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-light)',
            borderRadius: '1.15rem',
            padding: '1rem',
            boxShadow: 'var(--shadow-sm)',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '4px',
              height: '100%',
              backgroundColor: nextMeeting.color || 'var(--primary)'
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-dim)' }}>
              Next Up
            </span>
            {(() => {
              const status = getMeetingStatus(nextMeeting);
              return (
                <span
                  style={{
                    fontSize: '0.675rem',
                    fontWeight: 700,
                    padding: '0.15rem 0.45rem',
                    borderRadius: '0.4rem',
                    backgroundColor: status.isLive ? 'rgba(239, 68, 68, 0.15)' : 'var(--primary-light)',
                    color: status.isLive ? '#EF4444' : 'var(--primary)',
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
              );
            })()}
          </div>

          <div style={{ fontSize: '0.875rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.35rem', lineHeight: 1.3 }}>
            {nextMeeting.title}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.725rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
            <Clock size={12} />
            <span>
              {new Date(nextMeeting.start_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })} - {new Date(nextMeeting.end_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>

          <button
            onClick={() => onJoinMeeting(nextMeeting)}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.4rem',
              padding: '0.45rem 0.75rem',
              backgroundColor: 'var(--primary)',
              color: 'white',
              border: 'none',
              borderRadius: '0.65rem',
              fontSize: '0.775rem',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 2px 6px var(--primary-glow)'
            }}
          >
            <Video size={13} />
            <span>Join Virtual Room</span>
          </button>
        </div>
      )}

      {/* Smart Free Slots Finder */}
      <div
        style={{
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-light)',
          borderRadius: '1.15rem',
          padding: '1rem',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.75rem' }}>
          <Sparkles size={15} color="var(--primary)" />
          <span style={{ fontSize: '0.825rem', fontWeight: 800, color: 'var(--text-main)' }}>
            AI Free Slot Finder
          </span>
        </div>

        <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)', marginBottom: '0.6rem' }}>
          Available open windows for today:
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          {freeSlots.length > 0 ? (
            freeSlots.map((slot, idx) => (
              <div
                key={idx}
                onClick={() => onOpenCreateWithSlot({
                  date: slot.date,
                  startTime: slot.startTime,
                  endTime: slot.endTime,
                  title: `${slot.label} Sync`
                })}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.45rem 0.65rem',
                  borderRadius: '0.6rem',
                  border: '1px dashed var(--border-light)',
                  backgroundColor: 'var(--bg-subtle)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-main)' }}>
                    {slot.startTime} – {slot.endTime}
                  </div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-dim)' }}>
                    {slot.durationMinutes} mins • {slot.label}
                  </div>
                </div>
                <span style={{ fontSize: '0.7rem', color: 'var(--primary)', fontWeight: 700 }}>
                  + Book
                </span>
              </div>
            ))
          ) : (
            <div style={{ fontSize: '0.725rem', color: 'var(--text-dim)', textAlign: 'center', padding: '0.5rem 0' }}>
              Schedule is fully booked today!
            </div>
          )}
        </div>
      </div>

      {/* Category Filters */}
      <div
        style={{
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-light)',
          borderRadius: '1.15rem',
          padding: '1rem',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Filter size={14} color="var(--text-muted)" />
            <span style={{ fontSize: '0.825rem', fontWeight: 800, color: 'var(--text-main)' }}>
              Categories
            </span>
          </div>
          <button
            onClick={onSelectAllCategories}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '0.675rem',
              color: 'var(--primary)',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            Select All
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          {Object.values(CATEGORIES).map(cat => {
            const isSelected = selectedCategories.includes(cat.id);
            const count = events.filter(e => (e.category || 'work') === cat.id).length;

            return (
              <div
                key={cat.id}
                onClick={() => onToggleCategory(cat.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.35rem 0.5rem',
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  backgroundColor: isSelected ? 'var(--bg-subtle)' : 'transparent',
                  transition: 'background 0.12s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div
                    style={{
                      width: '14px',
                      height: '14px',
                      borderRadius: '0.3rem',
                      border: `1.5px solid ${cat.color}`,
                      backgroundColor: isSelected ? cat.color : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    {isSelected && <Check size={10} color="white" strokeWidth={3} />}
                  </div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-main)' }}>
                    {cat.name}
                  </span>
                </div>

                <span
                  style={{
                    fontSize: '0.675rem',
                    color: 'var(--text-dim)',
                    fontWeight: 700,
                    padding: '0.05rem 0.35rem',
                    borderRadius: '0.3rem',
                    backgroundColor: 'var(--bg-subtle)'
                  }}
                >
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Schedule Shortcuts */}
      <div
        style={{
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-light)',
          borderRadius: '1.15rem',
          padding: '1rem',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.75rem' }}>
          <Zap size={14} color="#F59E0B" />
          <span style={{ fontSize: '0.825rem', fontWeight: 800, color: 'var(--text-main)' }}>
            Quick Shortcuts
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          <button
            onClick={() => onOpenCreateWithSlot({
              date: new Date().toISOString().split('T')[0],
              startTime: '09:30',
              endTime: '09:45',
              title: '⚡ Daily Fleet Standup',
              category: 'standup'
            })}
            style={{
              padding: '0.4rem 0.65rem',
              borderRadius: '0.6rem',
              border: '1px solid var(--border-light)',
              backgroundColor: 'var(--bg-subtle)',
              color: 'var(--text-main)',
              fontSize: '0.75rem',
              fontWeight: 600,
              cursor: 'pointer',
              textAlign: 'left'
            }}
          >
            ⚡ 15m Daily Standup
          </button>

          <button
            onClick={() => onOpenCreateWithSlot({
              date: new Date().toISOString().split('T')[0],
              startTime: '14:00',
              endTime: '15:00',
              title: '🎯 Deep Focus & Coding Block',
              category: 'focus'
            })}
            style={{
              padding: '0.4rem 0.65rem',
              borderRadius: '0.6rem',
              border: '1px solid var(--border-light)',
              backgroundColor: 'var(--bg-subtle)',
              color: 'var(--text-main)',
              fontSize: '0.75rem',
              fontWeight: 600,
              cursor: 'pointer',
              textAlign: 'left'
            }}
          >
            🎯 1h Deep Focus Block
          </button>

          <button
            onClick={() => onOpenCreateWithSlot({
              date: new Date().toISOString().split('T')[0],
              startTime: '16:00',
              endTime: '16:30',
              title: '🤝 1-on-1 Sync',
              category: 'meeting'
            })}
            style={{
              padding: '0.4rem 0.65rem',
              borderRadius: '0.6rem',
              border: '1px solid var(--border-light)',
              backgroundColor: 'var(--bg-subtle)',
              color: 'var(--text-main)',
              fontSize: '0.75rem',
              fontWeight: 600,
              cursor: 'pointer',
              textAlign: 'left'
            }}
          >
            🤝 30m 1-on-1 Sync
          </button>
        </div>
      </div>
    </div>
  );
}
