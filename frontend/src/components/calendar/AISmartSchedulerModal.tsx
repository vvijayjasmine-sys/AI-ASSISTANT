import React, { useState } from 'react';
import { api } from '../../services/api';
import { useWorkspace } from '../../context/WorkspaceContext';
import {
  Sparkles,
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  Users,
  CheckCircle2,
  AlertTriangle,
  X,
  ArrowRight,
  Zap
} from 'lucide-react';

interface AISmartSchedulerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEventCreated: () => void;
}

export default function AISmartSchedulerModal({
  isOpen,
  onClose,
  onEventCreated
}: AISmartSchedulerModalProps) {
  const { addToast } = useWorkspace();
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [scheduledResult, setScheduledResult] = useState<any | null>(null);

  if (!isOpen) return null;

  const samplePrompts = [
    'Schedule a 45 min sprint retro with team tomorrow at 3 PM',
    'Set up 30m 1-on-1 with Sarah this Friday at 11 AM',
    'Block 1.5h deep focus work today at 4 PM for architecture',
    'Schedule client product demo next Monday at 2 PM'
  ];

  const handleSchedule = async (promptText?: string) => {
    const textToUse = promptText || prompt;
    if (!textToUse.trim()) return;

    setIsProcessing(true);
    setScheduledResult(null);

    try {
      const res = await api.aiSchedule(textToUse);
      setScheduledResult(res);
      addToast({
        title: 'Meeting Scheduled by ChatVJ',
        message: res.briefing || 'Event added to calendar.',
        type: 'success'
      });
      onEventCreated();
    } catch {
      addToast({ title: 'AI Scheduling failed', message: 'Please try a clearer prompt.', type: 'error' });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        onClick={e => e.stopPropagation()}
        style={{
          maxWidth: '560px',
          padding: '1.5rem 1.75rem',
          borderRadius: '1.5rem',
          boxShadow: 'var(--shadow-lg)'
        }}
      >
        {/* Header */}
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '0.75rem',
                backgroundColor: 'rgba(124, 58, 237, 0.12)',
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Sparkles size={18} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                AI Smart Scheduler
              </h3>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Powered by Google Gemini AI & Real-time Conflict Engine
              </div>
            </div>
          </div>

          <button onClick={onClose} className="action-icon-btn" style={{ width: '32px', height: '32px' }}>
            <X size={16} />
          </button>
        </div>

        {/* Natural Language Prompt Input */}
        <div style={{ marginBottom: '1.25rem' }}>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.4rem', color: 'var(--text-main)' }}>
            Tell ChatVJ what you want to schedule:
          </label>
          <div style={{ position: 'relative' }}>
            <textarea
              rows={3}
              placeholder="e.g. Schedule a 45 min architecture review with alex.mercer@chatvj.ai tomorrow at 3 PM..."
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                  handleSchedule();
                }
              }}
              autoFocus
              style={{
                width: '100%',
                padding: '0.75rem 0.85rem',
                borderRadius: '0.85rem',
                border: '1.5px solid var(--primary-border)',
                backgroundColor: 'var(--bg-subtle)',
                color: 'var(--text-main)',
                fontSize: '0.875rem',
                lineHeight: 1.4,
                outline: 'none',
                resize: 'none'
              }}
            />
          </div>

          {/* Preset Prompts */}
          <div style={{ marginTop: '0.65rem' }}>
            <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-dim)', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Example Prompts:
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              {samplePrompts.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setPrompt(p);
                    handleSchedule(p);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.4rem 0.65rem',
                    borderRadius: '0.55rem',
                    border: '1px solid var(--border-light)',
                    backgroundColor: 'var(--bg-card)',
                    color: 'var(--text-muted)',
                    fontSize: '0.75rem',
                    textAlign: 'left',
                    cursor: 'pointer',
                    transition: 'all 0.12s ease'
                  }}
                  className="ai-preset-btn"
                >
                  <span>"{p}"</span>
                  <Zap size={12} color="var(--primary)" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Result Card if scheduled */}
        {scheduledResult && scheduledResult.event && (
          <div
            style={{
              padding: '1rem',
              borderRadius: '1rem',
              backgroundColor: 'rgba(16, 185, 129, 0.08)',
              border: '1.5px solid #10B981',
              marginBottom: '1.25rem',
              animation: 'fadeIn 0.2s ease'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.5rem' }}>
              <CheckCircle2 size={16} color="#10B981" />
              <span style={{ fontSize: '0.825rem', fontWeight: 800, color: '#10B981' }}>
                Successfully Scheduled!
              </span>
            </div>

            <div style={{ fontSize: '0.925rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.25rem' }}>
              {scheduledResult.event.title}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <CalendarIcon size={12} />
                {new Date(scheduledResult.event.start_time).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
              </span>

              <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <Clock size={12} />
                {new Date(scheduledResult.event.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} – {new Date(scheduledResult.event.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>

              <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <MapPin size={12} />
                {scheduledResult.event.location || 'ChatVJ Virtual Room'}
              </span>
            </div>

            {scheduledResult.has_conflicts && (
              <div style={{ fontSize: '0.725rem', color: '#D97706', display: 'flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.35rem' }}>
                <AlertTriangle size={13} />
                <span>Notice: Overlaps with {scheduledResult.conflicts?.length} existing event(s).</span>
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '0.5rem',
            paddingTop: '0.75rem',
            borderTop: '1px solid var(--border-light)'
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '0.65rem',
              border: '1px solid var(--border-light)',
              backgroundColor: 'var(--bg-subtle)',
              fontSize: '0.825rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            {scheduledResult ? 'Done' : 'Cancel'}
          </button>

          <button
            type="button"
            onClick={() => handleSchedule()}
            disabled={!prompt.trim() || isProcessing}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.5rem 1.25rem',
              borderRadius: '0.65rem',
              border: 'none',
              backgroundColor: 'var(--primary)',
              color: 'white',
              fontSize: '0.825rem',
              fontWeight: 700,
              cursor: !prompt.trim() || isProcessing ? 'not-allowed' : 'pointer',
              boxShadow: '0 4px 12px var(--primary-glow)'
            }}
          >
            <Sparkles size={15} />
            <span>{isProcessing ? 'Scheduling with AI...' : 'Parse & Schedule'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
