import React from 'react';
import {
  Sparkles,
  Code,
  Calendar,
  FileText,
  Search,
  FileEdit,
  ArrowUpRight,
  Zap,
  BookOpen
} from 'lucide-react';

interface PromptCardsProps {
  onSelectPrompt: (prompt: string) => void;
}

interface PromptCardData {
  id: string;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  category: string;
  title: string;
  desc: string;
  prompt: string;
}

const PROMPT_CARDS: PromptCardData[] = [
  {
    id: 'explain',
    icon: <Sparkles size={16} />,
    iconBg: 'rgba(124, 58, 237, 0.1)',
    iconColor: 'var(--primary)',
    category: 'Reasoning',
    title: 'Explain Quantum Computing',
    desc: 'Break down superposition and qubits with simple intuitive analogies',
    prompt: 'Explain quantum computing in simple terms with intuitive real-world examples.'
  },
  {
    id: 'writing',
    icon: <FileEdit size={16} />,
    iconBg: 'rgba(59, 130, 246, 0.1)',
    iconColor: '#3B82F6',
    category: 'Writing',
    title: 'Draft Executive Project Update',
    desc: 'Synthesize deliverables, milestone progress, and blockers for stakeholders',
    prompt: 'Draft an executive project update email covering key milestones and upcoming sprint sync.'
  },
  {
    id: 'coding',
    icon: <Code size={16} />,
    iconBg: 'rgba(139, 92, 246, 0.1)',
    iconColor: '#8B5CF6',
    category: 'Engineering',
    title: 'Debug Async Python / TS Code',
    desc: 'Analyze stack traces, memory leaks, and concurrent event loop collisions',
    prompt: 'Help me debug my async code and explain best practices for concurrency and error handling.'
  },
  {
    id: 'scheduler',
    icon: <Calendar size={16} />,
    iconBg: 'rgba(16, 185, 129, 0.1)',
    iconColor: '#10B981',
    category: 'Planning',
    title: 'Schedule Team Sync with Conflict Check',
    desc: 'Book calendar meetings with automated conflict detection and room link',
    prompt: 'Schedule a team architecture review meeting tomorrow at 3 PM with conflict checks.'
  },
  {
    id: 'research',
    icon: <Search size={16} />,
    iconBg: 'rgba(6, 182, 212, 0.1)',
    iconColor: '#06B6D4',
    category: 'Research',
    title: 'Research AI Agent Fleet Trends',
    desc: 'Generate a multi-source intelligence report on autonomous multi-agent systems',
    prompt: '/research What are the latest breakthroughs and benchmarks in autonomous AI multi-agent orchestration in 2026?'
  },
  {
    id: 'summarize',
    icon: <FileText size={16} />,
    iconBg: 'rgba(236, 72, 153, 0.1)',
    iconColor: '#EC4899',
    category: 'Documents',
    title: 'Summarize Technical Architecture',
    desc: 'Extract executive takeaways, key findings, and action items from document',
    prompt: '/summarize Summarize the core findings and architecture from my document.'
  }
];

export default function PromptCards({ onSelectPrompt }: PromptCardsProps) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: '0.85rem',
        width: '100%',
        maxWidth: '780px',
        margin: '0 auto',
        textAlign: 'left'
      }}
    >
      {PROMPT_CARDS.map(card => (
        <div
          key={card.id}
          onClick={() => onSelectPrompt(card.prompt)}
          className="prompt-card-item"
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-light)',
            borderRadius: '1rem',
            padding: '1rem 1.15rem',
            cursor: 'pointer',
            transition: 'all 0.18s cubic-bezier(0.4, 0, 0.2, 1)',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.85rem',
            boxShadow: 'var(--shadow-xs)',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          {/* Icon Box */}
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '0.65rem',
              backgroundColor: card.iconBg,
              color: card.iconColor,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            {card.icon}
          </div>

          {/* Content */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '0.2rem'
              }}
            >
              <span
                style={{
                  fontSize: '0.65rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  color: card.iconColor
                }}
              >
                {card.category}
              </span>
              <ArrowUpRight size={14} className="prompt-arrow-icon" style={{ color: 'var(--text-dim)', transition: 'transform 0.15s ease' }} />
            </div>

            <div
              style={{
                fontSize: '0.875rem',
                fontWeight: 700,
                color: 'var(--text-main)',
                marginBottom: '0.25rem',
                lineHeight: 1.3
              }}
            >
              {card.title}
            </div>

            <div
              style={{
                fontSize: '0.75rem',
                color: 'var(--text-muted)',
                lineHeight: 1.4,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden'
              }}
            >
              {card.desc}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
