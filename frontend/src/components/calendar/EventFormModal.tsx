import React, { useState, useEffect } from 'react';
import { CalendarEvent, CATEGORIES, COLOR_PALETTE } from './types';
import { api } from '../../services/api';
import {
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  Users,
  Video,
  AlertTriangle,
  X,
  Trash2,
  Sparkles,
  Link as LinkIcon,
  RefreshCw,
  Bell,
  Repeat
} from 'lucide-react';

interface EventFormModalProps {
  isOpen: boolean;
  editingEvent: CalendarEvent | null;
  initialDate?: string;
  initialStartTime?: string;
  initialEndTime?: string;
  initialTitle?: string;
  initialCategory?: string;
  onClose: () => void;
  onSave: (eventData: Partial<CalendarEvent>) => Promise<void>;
  onDelete?: (id: string | number) => void;
}

export default function EventFormModal({
  isOpen,
  editingEvent,
  initialDate,
  initialStartTime,
  initialEndTime,
  initialTitle,
  initialCategory,
  onClose,
  onSave,
  onDelete
}: EventFormModalProps) {
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0]);
  const [formStartTime, setFormStartTime] = useState('14:00');
  const [formEndTime, setFormEndTime] = useState('15:00');
  const [formColor, setFormColor] = useState('#7C3AED');
  const [formCategory, setFormCategory] = useState('work');
  const [formLocation, setFormLocation] = useState('ChatVJ Virtual Room');
  const [formAttendees, setFormAttendees] = useState('alex.mercer@chatvj.ai');
  const [formReminder, setFormReminder] = useState(15);
  const [formRecurrence, setFormRecurrence] = useState('none');
  const [isAllDay, setIsAllDay] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Conflict detection
  const [hasConflict, setHasConflict] = useState(false);
  const [conflictList, setConflictList] = useState<any[]>([]);

  useEffect(() => {
    if (editingEvent) {
      setFormTitle(editingEvent.title);
      setFormDesc(editingEvent.description || '');
      const sDate = new Date(editingEvent.start_time);
      const eDate = new Date(editingEvent.end_time);
      setFormDate(sDate.toISOString().split('T')[0]);
      setFormStartTime(sDate.toTimeString().slice(0, 5));
      setFormEndTime(eDate.toTimeString().slice(0, 5));
      setFormColor(editingEvent.color || '#7C3AED');
      setFormCategory(editingEvent.category || 'work');
      setFormLocation(editingEvent.location || 'ChatVJ Virtual Room');
      setFormAttendees(
        Array.isArray(editingEvent.attendees)
          ? editingEvent.attendees.join(', ')
          : editingEvent.attendees || ''
      );
      setFormReminder(editingEvent.reminder_minutes || 15);
      setFormRecurrence(editingEvent.recurrence || 'none');
      setIsAllDay(Boolean(editingEvent.is_all_day || editingEvent.all_day));
    } else {
      setFormTitle(initialTitle || '');
      setFormDesc('');
      setFormDate(initialDate || new Date().toISOString().split('T')[0]);
      setFormStartTime(initialStartTime || '14:00');
      setFormEndTime(initialEndTime || '15:00');
      setFormColor(CATEGORIES[initialCategory || 'work']?.color || '#7C3AED');
      setFormCategory(initialCategory || 'work');
      setFormLocation('ChatVJ Virtual Room');
      setFormAttendees('alex.mercer@chatvj.ai');
      setFormReminder(15);
      setFormRecurrence('none');
      setIsAllDay(false);
    }
  }, [editingEvent, initialDate, initialStartTime, initialEndTime, initialTitle, initialCategory, isOpen]);

  // Dynamic real-time conflict checking
  useEffect(() => {
    if (!isOpen || isAllDay) {
      setHasConflict(false);
      return;
    }

    const startIso = `${formDate}T${formStartTime}:00`;
    const endIso = `${formDate}T${formEndTime}:00`;

    const timer = setTimeout(async () => {
      try {
        const res = await api.checkConflicts(startIso, endIso, editingEvent?.id || undefined);
        setHasConflict(res.has_conflicts);
        setConflictList(res.conflicts || []);
      } catch {
        // Fallback
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [formDate, formStartTime, formEndTime, isAllDay, isOpen, editingEvent]);

  if (!isOpen) return null;

  const handleAdjustDuration = (minsToAdd: number) => {
    const [h, m] = formStartTime.split(':').map(Number);
    const startDate = new Date();
    startDate.setHours(h, m, 0, 0);
    const endDate = new Date(startDate.getTime() + minsToAdd * 60000);
    const endH = String(endDate.getHours()).padStart(2, '0');
    const endM = String(endDate.getMinutes()).padStart(2, '0');
    setFormEndTime(`${endH}:${endM}`);
  };

  const handleGenerateRoomLink = () => {
    const randomCode = Math.random().toString(36).substring(2, 8);
    setFormLocation(`https://meet.chatvj.ai/room-${randomCode}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    setIsSaving(true);
    const startIso = `${formDate}T${formStartTime}:00`;
    const endIso = `${formDate}T${formEndTime}:00`;

    const attendeeList = formAttendees
      .split(',')
      .map(a => a.trim())
      .filter(Boolean);

    try {
      await onSave({
        title: formTitle,
        description: formDesc,
        start_time: startIso,
        end_time: endIso,
        color: formColor,
        category: formCategory,
        location: formLocation,
        attendees: attendeeList,
        reminder_minutes: formReminder,
        recurrence: formRecurrence,
        is_all_day: isAllDay,
        all_day: isAllDay
      });
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  const quickTemplates = [
    '🚀 Sprint Retrospective',
    '🤝 1-on-1 Architecture Sync',
    '🎨 UI/UX Design Review',
    '🎯 Deep Focus Block',
    '💼 Client Demo & Q&A'
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        onClick={e => e.stopPropagation()}
        style={{
          maxWidth: '560px',
          maxHeight: '90vh',
          overflowY: 'auto',
          padding: '1.5rem 1.75rem',
          borderRadius: '1.5rem',
          boxShadow: 'var(--shadow-lg)'
        }}
      >
        {/* Modal Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1.25rem',
            paddingBottom: '0.75rem',
            borderBottom: '1px solid var(--border-light)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '0.5rem',
                backgroundColor: formColor ? `${formColor}20` : 'var(--primary-light)',
                color: formColor || 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <CalendarIcon size={16} />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>
              {editingEvent ? 'Edit Event' : 'Schedule New Event'}
            </h3>
          </div>
          <button onClick={onClose} className="action-icon-btn" style={{ width: '32px', height: '32px' }}>
            <X size={16} />
          </button>
        </div>

        {/* Real-time Conflict Detection Banner */}
        {hasConflict && (
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.65rem',
              padding: '0.75rem 1rem',
              backgroundColor: 'rgba(245, 158, 11, 0.12)',
              border: '1px solid #F59E0B',
              borderRadius: '0.85rem',
              marginBottom: '1rem',
              color: '#D97706',
              fontSize: '0.8rem'
            }}
          >
            <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong>Schedule Conflict Detected!</strong>
              <div style={{ marginTop: '0.2rem' }}>
                Overlaps with: {conflictList.map(c => `"${c.title}"`).join(', ')}.
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Title input */}
          <div>
            <label style={{ display: 'block', fontSize: '0.775rem', fontWeight: 700, marginBottom: '0.35rem', color: 'var(--text-main)' }}>
              Event Title *
            </label>
            <input
              type="text"
              placeholder="e.g. Q3 Fleet Architecture Review"
              value={formTitle}
              onChange={e => setFormTitle(e.target.value)}
              autoFocus
              required
              style={{
                width: '100%',
                padding: '0.65rem 0.85rem',
                borderRadius: '0.65rem',
                border: '1px solid var(--border-light)',
                backgroundColor: 'var(--bg-subtle)',
                color: 'var(--text-main)',
                fontSize: '0.875rem',
                fontWeight: 600,
                outline: 'none'
              }}
            />

            {/* Quick Title Templates */}
            {!editingEvent && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', marginTop: '0.4rem' }}>
                {quickTemplates.map(tpl => (
                  <button
                    key={tpl}
                    type="button"
                    onClick={() => setFormTitle(tpl)}
                    style={{
                      padding: '0.15rem 0.45rem',
                      borderRadius: '0.4rem',
                      border: '1px solid var(--border-light)',
                      backgroundColor: 'transparent',
                      color: 'var(--text-muted)',
                      fontSize: '0.675rem',
                      cursor: 'pointer'
                    }}
                  >
                    {tpl}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Category Selector */}
          <div>
            <label style={{ display: 'block', fontSize: '0.775rem', fontWeight: 700, marginBottom: '0.35rem', color: 'var(--text-main)' }}>
              Category
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {Object.values(CATEGORIES).map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setFormCategory(cat.id);
                    setFormColor(cat.color);
                  }}
                  style={{
                    padding: '0.3rem 0.65rem',
                    borderRadius: '0.5rem',
                    border: formCategory === cat.id ? `1.5px solid ${cat.color}` : '1px solid var(--border-light)',
                    backgroundColor: formCategory === cat.id ? cat.bgLight : 'var(--bg-subtle)',
                    color: formCategory === cat.id ? cat.color : 'var(--text-main)',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'all 0.12s ease'
                  }}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Date and Times */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.775rem', fontWeight: 700, marginBottom: '0.35rem', color: 'var(--text-main)' }}>
                Date
              </label>
              <input
                type="date"
                value={formDate}
                onChange={e => setFormDate(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.55rem',
                  borderRadius: '0.65rem',
                  border: '1px solid var(--border-light)',
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--text-main)',
                  fontSize: '0.825rem'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.775rem', fontWeight: 700, marginBottom: '0.35rem', color: 'var(--text-main)' }}>
                Start Time
              </label>
              <input
                type="time"
                value={formStartTime}
                onChange={e => setFormStartTime(e.target.value)}
                disabled={isAllDay}
                style={{
                  width: '100%',
                  padding: '0.55rem',
                  borderRadius: '0.65rem',
                  border: '1px solid var(--border-light)',
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--text-main)',
                  fontSize: '0.825rem'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.775rem', fontWeight: 700, marginBottom: '0.35rem', color: 'var(--text-main)' }}>
                End Time
              </label>
              <input
                type="time"
                value={formEndTime}
                onChange={e => setFormEndTime(e.target.value)}
                disabled={isAllDay}
                style={{
                  width: '100%',
                  padding: '0.55rem',
                  borderRadius: '0.65rem',
                  border: '1px solid var(--border-light)',
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--text-main)',
                  fontSize: '0.825rem'
                }}
              />
            </div>
          </div>

          {/* Quick Duration Pills */}
          {!isAllDay && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)', fontWeight: 600 }}>
                Quick Duration:
              </span>
              {[15, 30, 45, 60, 90].map(mins => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => handleAdjustDuration(mins)}
                  style={{
                    padding: '0.2rem 0.45rem',
                    borderRadius: '0.4rem',
                    border: '1px solid var(--border-light)',
                    backgroundColor: 'var(--bg-subtle)',
                    color: 'var(--text-main)',
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  +{mins}m
                </button>
              ))}
            </div>
          )}

          {/* Location & Virtual Room URL */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
              <label style={{ fontSize: '0.775rem', fontWeight: 700, color: 'var(--text-main)' }}>
                Location / Virtual Room Link
              </label>
              <button
                type="button"
                onClick={handleGenerateRoomLink}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--primary)',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem'
                }}
              >
                <Sparkles size={11} />
                <span>Generate ChatVJ Room</span>
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <input
                type="text"
                placeholder="ChatVJ Virtual Room or Google Meet link"
                value={formLocation}
                onChange={e => setFormLocation(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.6rem 0.85rem',
                  borderRadius: '0.65rem',
                  border: '1px solid var(--border-light)',
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--text-main)',
                  fontSize: '0.825rem'
                }}
              />
            </div>
          </div>

          {/* Attendees */}
          <div>
            <label style={{ display: 'block', fontSize: '0.775rem', fontWeight: 700, marginBottom: '0.35rem', color: 'var(--text-main)' }}>
              Attendees (comma-separated emails or names)
            </label>
            <input
              type="text"
              placeholder="alex.mercer@chatvj.ai, sarah.chen@chatvj.ai"
              value={formAttendees}
              onChange={e => setFormAttendees(e.target.value)}
              style={{
                width: '100%',
                padding: '0.6rem 0.85rem',
                borderRadius: '0.65rem',
                border: '1px solid var(--border-light)',
                backgroundColor: 'var(--bg-subtle)',
                color: 'var(--text-main)',
                fontSize: '0.825rem'
              }}
            />
          </div>

          {/* Reminders & Recurrence */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.775rem', fontWeight: 700, marginBottom: '0.35rem', color: 'var(--text-main)' }}>
                Reminder Notification
              </label>
              <select
                value={formReminder}
                onChange={e => setFormReminder(Number(e.target.value))}
                style={{
                  width: '100%',
                  padding: '0.55rem',
                  borderRadius: '0.65rem',
                  border: '1px solid var(--border-light)',
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--text-main)',
                  fontSize: '0.825rem'
                }}
              >
                <option value={5}>5 minutes before</option>
                <option value={10}>10 minutes before</option>
                <option value={15}>15 minutes before</option>
                <option value={30}>30 minutes before</option>
                <option value={60}>1 hour before</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.775rem', fontWeight: 700, marginBottom: '0.35rem', color: 'var(--text-main)' }}>
                Recurrence
              </label>
              <select
                value={formRecurrence}
                onChange={e => setFormRecurrence(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.55rem',
                  borderRadius: '0.65rem',
                  border: '1px solid var(--border-light)',
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--text-main)',
                  fontSize: '0.825rem'
                }}
              >
                <option value="none">Does not repeat</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="biweekly">Every 2 Weeks</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
          </div>

          {/* Color Palette */}
          <div>
            <label style={{ display: 'block', fontSize: '0.775rem', fontWeight: 700, marginBottom: '0.35rem', color: 'var(--text-main)' }}>
              Color Tag
            </label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {COLOR_PALETTE.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setFormColor(c)}
                  style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '50%',
                    backgroundColor: c,
                    border: formColor === c ? '3px solid white' : 'none',
                    boxShadow: formColor === c ? `0 0 0 2px ${c}` : 'none',
                    cursor: 'pointer',
                    transition: 'transform 0.12s ease'
                  }}
                />
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label style={{ display: 'block', fontSize: '0.775rem', fontWeight: 700, marginBottom: '0.35rem', color: 'var(--text-main)' }}>
              Description / Agenda Notes
            </label>
            <textarea
              rows={3}
              placeholder="Outline topics, meeting objectives, or pre-read materials..."
              value={formDesc}
              onChange={e => setFormDesc(e.target.value)}
              style={{
                width: '100%',
                padding: '0.6rem 0.85rem',
                borderRadius: '0.65rem',
                border: '1px solid var(--border-light)',
                backgroundColor: 'var(--bg-subtle)',
                color: 'var(--text-main)',
                fontSize: '0.825rem',
                resize: 'vertical'
              }}
            />
          </div>

          {/* Footer Actions */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: '0.75rem',
              paddingTop: '1rem',
              borderTop: '1px solid var(--border-light)'
            }}
          >
            {editingEvent && onDelete ? (
              <button
                type="button"
                onClick={() => onDelete(editingEvent.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.5rem 0.85rem',
                  backgroundColor: 'transparent',
                  color: 'var(--danger)',
                  border: '1px solid var(--danger)',
                  borderRadius: '0.65rem',
                  fontWeight: 600,
                  fontSize: '0.8rem',
                  cursor: 'pointer'
                }}
              >
                <Trash2 size={14} />
                <span>Delete</span>
              </button>
            ) : <div />}

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={onClose}
                style={{
                  padding: '0.5rem 1rem',
                  borderRadius: '0.65rem',
                  border: '1px solid var(--border-light)',
                  backgroundColor: 'var(--bg-subtle)',
                  fontWeight: 600,
                  fontSize: '0.825rem',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!formTitle.trim() || isSaving}
                style={{
                  padding: '0.5rem 1.25rem',
                  borderRadius: '0.65rem',
                  border: 'none',
                  backgroundColor: 'var(--primary)',
                  color: 'white',
                  fontWeight: 700,
                  fontSize: '0.825rem',
                  cursor: !formTitle.trim() || isSaving ? 'not-allowed' : 'pointer',
                  boxShadow: '0 4px 12px var(--primary-glow)'
                }}
              >
                {isSaving ? 'Saving...' : editingEvent ? 'Save Changes' : 'Schedule Event'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
