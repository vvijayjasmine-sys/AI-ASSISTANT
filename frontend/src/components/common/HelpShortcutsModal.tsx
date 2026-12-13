import React from 'react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { HelpCircle, X, Sparkles, BookOpen, ExternalLink, ArrowRight } from 'lucide-react';

const SHORTCUTS = [
  { key: 'Ctrl + K / ⌘K', desc: 'Open Command Palette & Global Search' },
  { key: 'Ctrl + / / ⌘/', desc: 'Toggle Keyboard Shortcuts & Help' },
  { key: 'Enter', desc: 'Send AI prompt in chat' },
  { key: 'Shift + Enter', desc: 'Insert new line in chat composer' },
  { key: 'Esc', desc: 'Close any open modal or popover' }
];

export default function HelpShortcutsModal() {
  const { isHelpOpen, closeHelp, openAgentGuide, openRAGGuide } = useWorkspace();

  if (!isHelpOpen) return null;

  return (
    <div className="modal-overlay" onClick={closeHelp}>
      <div
        className="modal-content"
        onClick={e => e.stopPropagation()}
        style={{
          maxWidth: '560px',
          width: '92vw',
          borderRadius: '1.25rem',
          padding: '1.5rem',
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-light)',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.25)'
        }}
      >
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
            <HelpCircle size={18} color="var(--primary)" />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)' }}>Help & Keyboard Shortcuts</h3>
          </div>
          <button
            onClick={closeHelp}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-dim)' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Shortcuts List */}
        <div style={{ marginBottom: '1.5rem' }}>
          <h4
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              color: 'var(--text-dim)',
              marginBottom: '0.75rem',
              textTransform: 'uppercase',
              letterSpacing: '0.08em'
            }}
          >
            Keyboard Shortcuts
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {SHORTCUTS.map(sc => (
              <div
                key={sc.key}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.65rem 0.85rem',
                  backgroundColor: 'var(--bg-subtle)',
                  borderRadius: '0.65rem',
                  border: '1px solid var(--border-light)'
                }}
              >
                <span style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>{sc.desc}</span>
                <kbd
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    border: '1px solid var(--border-light)',
                    borderRadius: '0.35rem',
                    padding: '0.2rem 0.5rem',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    color: 'var(--primary)',
                    fontFamily: 'var(--font-mono)'
                  }}
                >
                  {sc.key}
                </kbd>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Interactive Productivity Guides */}
        <div>
          <h4
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              color: 'var(--text-dim)',
              marginBottom: '0.75rem',
              textTransform: 'uppercase',
              letterSpacing: '0.08em'
            }}
          >
            Productivity Guides (Click to Open In-Depth Guidance)
          </h4>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            {/* AI Agent Routing Card */}
            <div
              onClick={() => {
                closeHelp();
                openAgentGuide();
              }}
              style={{
                padding: '1rem',
                border: '1.5px solid var(--border-light)',
                borderRadius: '0.85rem',
                backgroundColor: 'var(--bg-subtle)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                position: 'relative'
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.borderColor = 'var(--primary)';
                (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 12px rgba(124, 58, 237, 0.15)';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-light)';
                (e.currentTarget as HTMLElement).style.boxShadow = 'none';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <Sparkles size={18} color="var(--primary)" />
                <ExternalLink size={13} color="var(--text-dim)" />
              </div>
              <div style={{ fontWeight: 750, fontSize: '0.875rem', color: 'var(--text-main)', marginBottom: '0.2rem' }}>
                AI Agent Routing
              </div>
              <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)', lineHeight: 1.35 }}>
                How Orchestrator automatically selects agents & tools.
              </div>
              <div style={{ marginTop: '0.65rem', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.7rem', color: 'var(--primary)', fontWeight: 700 }}>
                <span>Open Guide</span>
                <ArrowRight size={12} />
              </div>
            </div>

            {/* Document RAG Card */}
            <div
              onClick={() => {
                closeHelp();
                openRAGGuide();
              }}
              style={{
                padding: '1rem',
                border: '1.5px solid var(--border-light)',
                borderRadius: '0.85rem',
                backgroundColor: 'var(--bg-subtle)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                position: 'relative'
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.borderColor = '#EC4899';
                (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 12px rgba(236, 72, 153, 0.15)';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-light)';
                (e.currentTarget as HTMLElement).style.boxShadow = 'none';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <BookOpen size={18} color="#EC4899" />
                <ExternalLink size={13} color="var(--text-dim)" />
              </div>
              <div style={{ fontWeight: 750, fontSize: '0.875rem', color: 'var(--text-main)', marginBottom: '0.2rem' }}>
                Document RAG
              </div>
              <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)', lineHeight: 1.35 }}>
                Ask questions directly across PDF and DOCX files.
              </div>
              <div style={{ marginTop: '0.65rem', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.7rem', color: '#EC4899', fontWeight: 700 }}>
                <span>Open Guide</span>
                <ArrowRight size={12} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
