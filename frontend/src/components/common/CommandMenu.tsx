import React from 'react';
import { Sparkles, Calendar, Search, FileText, CheckSquare, Code, Languages, FileEdit, Lightbulb } from 'lucide-react';

interface CommandMenuProps {
  onSelect: (command: string) => void;
  isOpen: boolean;
  filter?: string;
}

const COMMANDS = [
  { id: '/schedule', title: '/schedule', desc: 'Schedule a meeting or calendar event', icon: <Calendar size={16} color="#7C4DFF" /> },
  { id: '/research', title: '/research', desc: 'Deep dive research with source citations', icon: <Search size={16} color="#06B6D4" /> },
  { id: '/summarize', title: '/summarize', desc: 'Executive summary & key takeaways', icon: <FileText size={16} color="#EC4899" /> },
  { id: '/task', title: '/task', desc: 'Create trackable task with subtasks', icon: <CheckSquare size={16} color="#10B981" /> },
  { id: '/code', title: '/code', desc: 'Debug, analyze, or generate code', icon: <Code size={16} color="#8B5CF6" /> },
  { id: '/translate', title: '/translate', desc: 'Translate text between languages', icon: <Languages size={16} color="#F59E0B" /> },
  { id: '/plan', title: '/plan', desc: 'Generate optimal daily timeblocked schedule', icon: <Lightbulb size={16} color="#3B82F6" /> },
  { id: '/email', title: '/email', desc: 'Draft a professional business email', icon: <FileEdit size={16} color="#6366F1" /> }
];

export default function CommandMenu({ onSelect, isOpen, filter = '' }: CommandMenuProps) {
  if (!isOpen) return null;

  const filtered = COMMANDS.filter(c =>
    c.id.toLowerCase().includes(filter.toLowerCase()) ||
    c.desc.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div
      style={{
        position: 'absolute',
        bottom: '100%',
        left: '1rem',
        right: '1rem',
        marginBottom: '0.5rem',
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border-light)',
        borderRadius: '0.875rem',
        boxShadow: 'var(--shadow-lg)',
        padding: '0.5rem',
        maxHeight: '260px',
        overflowY: 'auto',
        zIndex: 50
      }}
    >
      <div style={{ padding: '0.35rem 0.5rem', fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase' }}>
        Smart Commands
      </div>
      {filtered.map(c => (
        <div
          key={c.id}
          onClick={() => onSelect(c.id + ' ')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.5rem 0.75rem',
            borderRadius: '0.5rem',
            cursor: 'pointer',
            transition: 'background 0.15s ease'
          }}
          className="nav-item"
        >
          {c.icon}
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-main)' }}>{c.title}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{c.desc}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
