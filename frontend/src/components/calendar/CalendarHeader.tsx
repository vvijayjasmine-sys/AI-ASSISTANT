import React from 'react';
import { ViewMode } from './types';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Sparkles,
  Search,
  Calendar as CalendarIcon,
  Grid,
  List,
  Columns,
  Square
} from 'lucide-react';

interface CalendarHeaderProps {
  currentDate: Date;
  viewMode: ViewMode;
  searchQuery: string;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  onViewModeChange: (mode: ViewMode) => void;
  onSearchChange: (query: string) => void;
  onOpenCreate: () => void;
  onOpenAiSchedule: () => void;
}

export default function CalendarHeader({
  currentDate,
  viewMode,
  searchQuery,
  onPrev,
  onNext,
  onToday,
  onViewModeChange,
  onSearchChange,
  onOpenCreate,
  onOpenAiSchedule
}: CalendarHeaderProps) {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Format header title based on view mode
  const getHeaderTitle = () => {
    if (viewMode === 'month') {
      return `${monthNames[month]} ${year}`;
    }
    if (viewMode === 'day') {
      return currentDate.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      });
    }
    if (viewMode === 'week') {
      const startOfWeek = new Date(currentDate);
      const day = startOfWeek.getDay();
      startOfWeek.setDate(startOfWeek.getDate() - day);
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(endOfWeek.getDate() + 6);

      const startStr = startOfWeek.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const endStr = endOfWeek.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      return `${startStr} – ${endStr}`;
    }
    return `Upcoming Agenda (${monthNames[month]} ${year})`;
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem',
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border-light)',
        borderRadius: '1.25rem',
        padding: '1rem 1.5rem',
        marginBottom: '1.25rem',
        boxShadow: 'var(--shadow-sm)'
      }}
    >
      {/* Left: Date Title & Navigation */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '0.75rem',
              backgroundColor: 'var(--primary-light)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--primary)'
            }}
          >
            <CalendarIcon size={20} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em', margin: 0 }}>
              {getHeaderTitle()}
            </h2>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>
              Intelligent multi-view scheduling & conflict detection
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginLeft: '0.5rem' }}>
          <button
            className="action-icon-btn"
            onClick={onPrev}
            title="Previous"
            style={{ width: '32px', height: '32px' }}
          >
            <ChevronLeft size={16} />
          </button>
          <button
            onClick={onToday}
            style={{
              padding: '0.35rem 0.85rem',
              borderRadius: '0.65rem',
              border: '1px solid var(--border-light)',
              backgroundColor: 'var(--bg-subtle)',
              fontSize: '0.8rem',
              fontWeight: 700,
              cursor: 'pointer',
              color: 'var(--text-main)',
              transition: 'all 0.15s ease'
            }}
          >
            Today
          </button>
          <button
            className="action-icon-btn"
            onClick={onNext}
            title="Next"
            style={{ width: '32px', height: '32px' }}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Center/Right: Search, View Switcher & Action Buttons */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
        {/* Search Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            backgroundColor: 'var(--bg-subtle)',
            border: '1px solid var(--border-light)',
            borderRadius: '0.65rem',
            padding: '0.4rem 0.75rem',
            width: '180px'
          }}
        >
          <Search size={14} color="var(--text-dim)" />
          <input
            type="text"
            placeholder="Search events..."
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            style={{
              border: 'none',
              background: 'transparent',
              fontSize: '0.8rem',
              color: 'var(--text-main)',
              outline: 'none',
              width: '100%'
            }}
          />
        </div>

        {/* View Mode Switcher */}
        <div
          style={{
            display: 'flex',
            backgroundColor: 'var(--bg-subtle)',
            padding: '0.25rem',
            borderRadius: '0.75rem',
            border: '1px solid var(--border-light)'
          }}
        >
          {(
            [
              { mode: 'month', label: 'Month', icon: Grid },
              { mode: 'week', label: 'Week', icon: Columns },
              { mode: 'day', label: 'Day', icon: Square },
              { mode: 'agenda', label: 'Agenda', icon: List }
            ] as const
          ).map(item => {
            const IconComponent = item.icon;
            const isActive = viewMode === item.mode;
            return (
              <button
                key={item.mode}
                onClick={() => onViewModeChange(item.mode)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.4rem 0.75rem',
                  borderRadius: '0.55rem',
                  border: 'none',
                  backgroundColor: isActive ? 'var(--bg-card)' : 'transparent',
                  color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                  fontWeight: isActive ? 700 : 500,
                  fontSize: '0.785rem',
                  cursor: 'pointer',
                  boxShadow: isActive ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                  transition: 'all 0.15s ease'
                }}
              >
                <IconComponent size={13} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* AI Smart Schedule Button */}
        <button
          onClick={onOpenAiSchedule}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.48rem 0.95rem',
            backgroundColor: 'rgba(124, 58, 237, 0.1)',
            color: 'var(--primary)',
            border: '1px solid var(--primary-border)',
            borderRadius: '0.75rem',
            fontWeight: 700,
            fontSize: '0.825rem',
            cursor: 'pointer',
            transition: 'all 0.15s ease'
          }}
          title="Schedule with Gemini AI using Natural Language"
        >
          <Sparkles size={15} />
          <span>AI Schedule</span>
        </button>

        {/* Add Event Primary Button */}
        <button
          onClick={onOpenCreate}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.5rem 1.15rem',
            backgroundColor: 'var(--primary)',
            color: 'white',
            border: 'none',
            borderRadius: '0.75rem',
            fontWeight: 700,
            fontSize: '0.85rem',
            cursor: 'pointer',
            boxShadow: '0 4px 12px var(--primary-glow)',
            transition: 'all 0.15s ease'
          }}
        >
          <Plus size={16} />
          <span>Add Event</span>
        </button>
      </div>
    </div>
  );
}
