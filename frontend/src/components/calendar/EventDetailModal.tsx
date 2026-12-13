import React, { useState } from 'react';
import { CalendarEvent, CATEGORIES } from './types';
import { api } from '../../services/api';
import { useWorkspace } from '../../context/WorkspaceContext';
import {
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  Users,
  Video,
  Edit2,
  Trash2,
  Download,
  Share2,
  Copy,
  Check,
  X,
  Sparkles,
  ExternalLink,
  FileText
} from 'lucide-react';

interface EventDetailModalProps {
  event: CalendarEvent;
  onClose: () => void;
  onOpenEdit: (event: CalendarEvent) => void;
  onDelete: (id: string | number) => void;
  onJoinMeeting: (event: CalendarEvent) => void;
}

export default function EventDetailModal({
  event,
  onClose,
  onOpenEdit,
  onDelete,
  onJoinMeeting
}: EventDetailModalProps) {
  const { addToast } = useWorkspace();
  const [copiedLink, setCopiedLink] = useState(false);
  const [isGeneratingAgenda, setIsGeneratingAgenda] = useState(false);
  const [aiAgenda, setAiAgenda] = useState<string | null>(event.ai_agenda || null);

  const s = new Date(event.start_time);
  const e = new Date(event.end_time);
  const durationMinutes = Math.round((e.getTime() - s.getTime()) / 60000);

  const attendeesList = Array.isArray(event.attendees)
    ? event.attendees
    : (event.attendees || '').split(',').map(a => a.trim()).filter(Boolean);

  const roomLink = event.location?.startsWith('http')
    ? event.location
    : `https://meet.chatvj.ai/room-${String(event.id).slice(-6)}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(roomLink);
    setCopiedLink(true);
    addToast({ title: 'Meeting Link Copied', message: roomLink, type: 'info' });
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleExportIcs = () => {
    api.exportToIcs({
      title: event.title,
      description: event.description,
      start_time: event.start_time,
      end_time: event.end_time,
      location: event.location
    });
    addToast({ title: 'Calendar Invite Downloaded', message: `${event.title}.ics`, type: 'success' });
  };

  const handleGenerateAgenda = async () => {
    setIsGeneratingAgenda(true);
    try {
      const agenda = await api.generateMeetingAgenda(event.title, event.description);
      setAiAgenda(agenda);
      await api.updateEvent(event.id, { ai_agenda: agenda });
      addToast({ title: 'AI Agenda Generated', type: 'success' });
    } catch {
      addToast({ title: 'Failed to generate agenda', type: 'error' });
    } finally {
      setIsGeneratingAgenda(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        onClick={e => e.stopPropagation()}
        style={{
          maxWidth: '560px',
          padding: 0,
          overflow: 'hidden',
          borderRadius: '1.5rem',
          boxShadow: 'var(--shadow-lg)'
        }}
      >
        {/* Color Top Banner */}
        <div
          style={{
            height: '10px',
            backgroundColor: event.color || 'var(--primary)'
          }}
        />

        <div style={{ padding: '1.5rem 1.75rem' }}>
          {/* Header with Category & Close button */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '1rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span
                style={{
                  fontSize: '0.725rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  padding: '0.2rem 0.55rem',
                  borderRadius: '0.4rem',
                  backgroundColor: event.color ? `${event.color}20` : 'var(--primary-light)',
                  color: event.color || 'var(--primary)'
                }}
              >
                {event.category || 'Work'}
              </span>

              <span
                style={{
                  fontSize: '0.725rem',
                  color: 'var(--text-dim)',
                  fontWeight: 600
                }}
              >
                {durationMinutes} mins
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <button
                onClick={handleExportIcs}
                className="action-icon-btn"
                style={{ width: '32px', height: '32px' }}
                title="Download .ics Calendar Invite"
              >
                <Download size={15} />
              </button>
              <button
                onClick={onClose}
                className="action-icon-btn"
                style={{ width: '32px', height: '32px' }}
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Title */}
          <h2
            style={{
              fontSize: '1.35rem',
              fontWeight: 800,
              color: 'var(--text-main)',
              lineHeight: 1.25,
              marginBottom: '0.75rem'
            }}
          >
            {event.title}
          </h2>

          {/* Date & Time Row */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              padding: '0.75rem 1rem',
              borderRadius: '0.85rem',
              backgroundColor: 'var(--bg-subtle)',
              marginBottom: '1.25rem',
              fontSize: '0.825rem',
              color: 'var(--text-main)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700 }}>
              <CalendarIcon size={16} color="var(--primary)" />
              <span>
                {s.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            </div>

            <div style={{ width: '1px', height: '18px', backgroundColor: 'var(--border-light)' }} />

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600 }}>
              <Clock size={16} color="var(--text-muted)" />
              <span>
                {s.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} – {e.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>

          {/* Virtual Meeting / Location Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.75rem 1rem',
              borderRadius: '0.85rem',
              border: '1px solid var(--border-light)',
              backgroundColor: 'var(--bg-card)',
              marginBottom: '1.25rem',
              gap: '0.75rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 0 }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '0.5rem',
                  backgroundColor: 'rgba(59, 130, 246, 0.12)',
                  color: '#3B82F6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <Video size={16} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-main)' }}>
                  {event.location || 'ChatVJ Virtual Room'}
                </div>
                <div
                  style={{
                    fontSize: '0.725rem',
                    color: 'var(--text-muted)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {roomLink}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.35rem', flexShrink: 0 }}>
              <button
                onClick={handleCopyLink}
                className="action-icon-btn"
                style={{ width: '32px', height: '32px' }}
                title="Copy Invite Link"
              >
                {copiedLink ? <Check size={14} color="#10B981" /> : <Copy size={14} />}
              </button>
              <button
                onClick={() => onJoinMeeting(event)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.4rem 0.85rem',
                  backgroundColor: 'var(--primary)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.55rem',
                  fontSize: '0.775rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 2px 6px var(--primary-glow)'
                }}
              >
                <Video size={13} />
                <span>Join</span>
              </button>
            </div>
          </div>

          {/* Attendees List */}
          {attendeesList.length > 0 && (
            <div style={{ marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.775rem', fontWeight: 700, color: 'var(--text-dim)', marginBottom: '0.45rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                <Users size={13} />
                <span>Attendees ({attendeesList.length})</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {attendeesList.map((att, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      padding: '0.25rem 0.6rem',
                      borderRadius: '9999px',
                      backgroundColor: 'var(--bg-subtle)',
                      border: '1px solid var(--border-light)',
                      fontSize: '0.75rem',
                      color: 'var(--text-main)',
                      fontWeight: 600
                    }}
                  >
                    <div
                      style={{
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--primary)',
                        color: 'white',
                        fontSize: '0.625rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800
                      }}
                    >
                      {att.charAt(0).toUpperCase()}
                    </div>
                    <span>{att}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Description */}
          {event.description && (
            <div style={{ marginBottom: '1.25rem' }}>
              <div style={{ fontSize: '0.775rem', fontWeight: 700, color: 'var(--text-dim)', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Description & Notes
              </div>
              <div
                style={{
                  fontSize: '0.825rem',
                  color: 'var(--text-muted)',
                  lineHeight: 1.5,
                  padding: '0.75rem',
                  borderRadius: '0.75rem',
                  backgroundColor: 'var(--bg-subtle)',
                  whiteSpace: 'pre-wrap'
                }}
              >
                {event.description}
              </div>
            </div>
          )}

          {/* AI Agenda Section */}
          <div
            style={{
              padding: '0.85rem 1rem',
              borderRadius: '1rem',
              border: '1px dashed var(--primary-border)',
              backgroundColor: 'rgba(124, 58, 237, 0.04)',
              marginBottom: '1.5rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Sparkles size={15} color="var(--primary)" />
                <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--primary)' }}>
                  AI Smart Agenda & Talking Points
                </span>
              </div>
              <button
                onClick={handleGenerateAgenda}
                disabled={isGeneratingAgenda}
                style={{
                  padding: '0.3rem 0.65rem',
                  borderRadius: '0.5rem',
                  border: '1px solid var(--primary-border)',
                  backgroundColor: 'var(--bg-card)',
                  color: 'var(--primary)',
                  fontSize: '0.725rem',
                  fontWeight: 700,
                  cursor: isGeneratingAgenda ? 'not-allowed' : 'pointer'
                }}
              >
                {isGeneratingAgenda ? 'Generating...' : aiAgenda ? 'Regenerate' : 'Generate AI Agenda'}
              </button>
            </div>

            {aiAgenda ? (
              <div
                style={{
                  fontSize: '0.785rem',
                  color: 'var(--text-main)',
                  lineHeight: 1.5,
                  whiteSpace: 'pre-wrap',
                  maxHeight: '140px',
                  overflowY: 'auto',
                  padding: '0.35rem 0'
                }}
              >
                {aiAgenda}
              </div>
            ) : (
              <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                Click to generate talking points, structured objectives, and meeting minutes automatically.
              </div>
            )}
          </div>

          {/* Action Buttons Footer */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingTop: '1rem',
              borderTop: '1px solid var(--border-light)'
            }}
          >
            <button
              onClick={() => {
                onDelete(event.id);
                onClose();
              }}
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

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={() => {
                  onClose();
                  onOpenEdit(event);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.5rem 1rem',
                  borderRadius: '0.65rem',
                  border: '1px solid var(--border-light)',
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--text-main)',
                  fontWeight: 600,
                  fontSize: '0.825rem',
                  cursor: 'pointer'
                }}
              >
                <Edit2 size={14} />
                <span>Edit Event</span>
              </button>

              <button
                onClick={() => {
                  onClose();
                  onJoinMeeting(event);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.5rem 1.25rem',
                  backgroundColor: 'var(--primary)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.65rem',
                  fontWeight: 700,
                  fontSize: '0.825rem',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px var(--primary-glow)'
                }}
              >
                <Video size={15} />
                <span>Join Virtual Room</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
