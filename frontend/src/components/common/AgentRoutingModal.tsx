import React, { useState } from 'react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useChat } from '../../context/ChatContext';
import {
  X,
  Sparkles,
  Bot,
  Calendar,
  Search,
  FileText,
  Code,
  PenTool,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Layers,
  Send,
  Zap
} from 'lucide-react';

interface AgentRoutingModalProps {
  isOpen?: boolean;
  onClose?: () => void;
}

const AGENT_LIST = [
  {
    id: 'orchestrator',
    name: 'Autonomous Orchestrator',
    tag: 'Primary Core',
    icon: <Bot size={18} color="#8B5CF6" />,
    color: '#8B5CF6',
    desc: 'Analyzes user prompt intent dynamically and orchestrates tool calls across tasks, calendar, documents, and web data.',
    triggers: ['General inquiries', 'Multi-step tasks', 'Workflow coordination', 'Task + Calendar joint planning'],
    samplePrompt: 'Review my pending sprint tasks, schedule a 30m review at 4 PM, and draft an agenda.'
  },
  {
    id: 'scheduler',
    name: 'Smart Scheduler',
    tag: 'Calendar & Time',
    icon: <Calendar size={18} color="#3B82F6" />,
    color: '#3B82F6',
    desc: 'Specialized in calendar scheduling, resolving event overlap conflicts, reminder alerts, and meeting coordination.',
    triggers: ['Schedule meeting', 'Check conflicts', 'Reschedule', 'Set reminders'],
    samplePrompt: 'Check my schedule for tomorrow and book a 1-hour Design Sync with the team.'
  },
  {
    id: 'researcher',
    name: 'Deep Researcher',
    tag: 'Knowledge & Web',
    icon: <Search size={18} color="#06B6D4" />,
    color: '#06B6D4',
    desc: 'Conducts deep-dive investigations across online sources, synthesizes competitive benchmarks, and compiles structured reports.',
    triggers: ['Market research', 'Competitor analysis', 'Fact finding', 'Trend analysis'],
    samplePrompt: 'Research the latest multi-agent RAG architectures and summarize top 3 advantages.'
  },
  {
    id: 'summarizer',
    name: 'Doc Summarizer',
    tag: 'Document Intelligence',
    icon: <FileText size={18} color="#EC4899" />,
    color: '#EC4899',
    desc: 'Extracts executive summaries, critical action items, risk matrices, and key statistics from lengthy documents.',
    triggers: ['Summarize PDF', 'Extract action items', 'Contract review', 'Meeting notes digest'],
    samplePrompt: 'Summarize the attached quarterly product roadmap into 5 high-impact bullet points.'
  },
  {
    id: 'coding',
    name: 'Coding & Debugging Agent',
    tag: 'Engineering',
    icon: <Code size={18} color="#10B981" />,
    color: '#10B981',
    desc: 'Generates robust code, debugs stack traces, formulates TypeScript schemas, and writes unit test suites.',
    triggers: ['Code generation', 'Bug fixing', 'API integration', 'Refactoring'],
    samplePrompt: 'Write a TypeScript helper function to debounce asynchronous API calls with cancellation.'
  },
  {
    id: 'writing',
    name: 'Executive Writing Agent',
    tag: 'Copy & Comms',
    icon: <PenTool size={18} color="#F59E0B" />,
    color: '#F59E0B',
    desc: 'Crafts persuasive executive memos, customer updates, technical documentation, and professional email communications.',
    triggers: ['Draft emails', 'PR releases', 'Blog posts', 'Stakeholder memos'],
    samplePrompt: 'Draft an engaging product launch announcement email for our new AI assistant platform.'
  }
];

export default function AgentRoutingModal(props: AgentRoutingModalProps) {
  const { setActiveTab, addToast, isAgentGuideOpen, closeAgentGuide } = useWorkspace();
  const { setSelectedAgent, sendMessage } = useChat();
  const [selectedAgentId, setSelectedAgentId] = useState<string>('orchestrator');

  const visible = props.isOpen !== undefined ? props.isOpen : isAgentGuideOpen;
  const handleClose = props.onClose || closeAgentGuide;

  if (!visible) return null;

  const currentAgent = AGENT_LIST.find(a => a.id === selectedAgentId) || AGENT_LIST[0];

  const handleTryPrompt = (agentId: string, promptText: string) => {
    setSelectedAgent(agentId);
    setActiveTab('chat');
    handleClose();
    addToast({
      title: `${currentAgent.name} Selected`,
      message: `Navigated to AI Chat with prompt ready.`,
      type: 'success'
    });
    sendMessage(promptText);
  };

  return (
    <div className="modal-overlay" onClick={handleClose} style={{ zIndex: 100 }}>
      <div
        className="modal-content"
        onClick={e => e.stopPropagation()}
        style={{
          maxWidth: '740px',
          width: '94vw',
          maxHeight: '88vh',
          overflowY: 'auto',
          padding: '1.75rem',
          borderRadius: '1.25rem',
          border: '1px solid var(--border-light)',
          backgroundColor: 'var(--bg-card)',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.35)'
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1.25rem',
            paddingBottom: '1rem',
            borderBottom: '1px solid var(--border-light)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '0.65rem',
                backgroundColor: 'rgba(124, 58, 237, 0.12)',
                border: '1px solid rgba(124, 58, 237, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Sparkles size={20} color="var(--primary)" />
            </div>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text-main)' }}>
                AI Agent Routing Architecture
              </h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                How ChatVJ&apos;s autonomous orchestrator analyzes intent and dispatches tasks
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-dim)',
              padding: '0.35rem',
              borderRadius: '0.5rem'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* 3-Step Routing Architecture Workflow */}
        <div style={{ marginBottom: '1.5rem' }}>
          <h4
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              color: 'var(--text-dim)',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              marginBottom: '0.75rem'
            }}
          >
            How Routing Works Behind The Scenes
          </h4>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '0.75rem'
            }}
          >
            <div
              style={{
                padding: '1rem',
                backgroundColor: 'var(--bg-subtle)',
                borderRadius: '0.85rem',
                border: '1px solid var(--border-light)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                <Cpu size={16} color="var(--primary)" />
                <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-main)' }}>1. Intent Analysis</span>
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                Gemini AI parses user prompts for domain entities, deadlines, tools, and output goals.
              </p>
            </div>

            <div
              style={{
                padding: '1rem',
                backgroundColor: 'var(--bg-subtle)',
                borderRadius: '0.85rem',
                border: '1px solid var(--border-light)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                <Layers size={16} color="#06B6D4" />
                <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-main)' }}>2. Agent Dispatch</span>
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                Routes requests to the specialized agent best tailored with domain prompts and tools.
              </p>
            </div>

            <div
              style={{
                padding: '1rem',
                backgroundColor: 'var(--bg-subtle)',
                borderRadius: '0.85rem',
                border: '1px solid var(--border-light)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                <Zap size={16} color="#10B981" />
                <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-main)' }}>3. Realtime Sync</span>
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                Updates tasks, calendar events, or documents and persists everything to Firebase Firestore.
              </p>
            </div>
          </div>
        </div>

        {/* Specialized Agents Grid */}
        <div style={{ marginBottom: '1.5rem' }}>
          <h4
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              color: 'var(--text-dim)',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              marginBottom: '0.75rem'
            }}
          >
            Specialized AI Agents in Your Workspace
          </h4>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
              gap: '0.65rem',
              marginBottom: '1rem'
            }}
          >
            {AGENT_LIST.map(ag => {
              const isSelected = ag.id === selectedAgentId;
              return (
                <div
                  key={ag.id}
                  onClick={() => setSelectedAgentId(ag.id)}
                  style={{
                    padding: '0.85rem',
                    borderRadius: '0.85rem',
                    border: `1.5px solid ${isSelected ? ag.color : 'var(--border-light)'}`,
                    backgroundColor: isSelected ? 'var(--primary-light)' : 'var(--bg-card)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    boxShadow: isSelected ? `0 4px 12px ${ag.color}22` : 'none'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                      {ag.icon}
                      <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-main)' }}>{ag.name}</span>
                    </div>
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', lineHeight: 1.35 }}>
                    {ag.tag}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Selected Agent In-Depth Detail Card */}
          <div
            style={{
              padding: '1.25rem',
              borderRadius: '1rem',
              backgroundColor: 'var(--bg-subtle)',
              border: `1px solid ${currentAgent.color}40`,
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {currentAgent.icon}
                <span style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-main)' }}>
                  {currentAgent.name}
                </span>
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    color: currentAgent.color,
                    backgroundColor: `${currentAgent.color}15`,
                    padding: '0.15rem 0.5rem',
                    borderRadius: '1rem'
                  }}
                >
                  {currentAgent.tag}
                </span>
              </div>
            </div>

            <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: '0.85rem' }}>
              {currentAgent.desc}
            </p>

            <div style={{ marginBottom: '1rem' }}>
              <div style={{ fontSize: '0.725rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
                Automatic Trigger Conditions:
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {currentAgent.triggers.map((t, idx) => (
                  <span
                    key={idx}
                    style={{
                      fontSize: '0.725rem',
                      fontWeight: 500,
                      color: 'var(--text-main)',
                      backgroundColor: 'var(--bg-card)',
                      padding: '0.2rem 0.6rem',
                      borderRadius: '0.4rem',
                      border: '1px solid var(--border-light)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.3rem'
                    }}
                  >
                    <CheckCircle2 size={12} color={currentAgent.color} />
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Example Prompt Box */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                padding: '0.75rem 1rem',
                borderRadius: '0.65rem',
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-light)'
              }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', fontWeight: 600 }}>Example Prompt:</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-main)', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  "{currentAgent.samplePrompt}"
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleTryPrompt(currentAgent.id, currentAgent.samplePrompt)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.5rem 0.9rem',
                  borderRadius: '0.55rem',
                  backgroundColor: 'var(--primary)',
                  color: '#FFFFFF',
                  border: 'none',
                  fontSize: '0.775rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  flexShrink: 0,
                  boxShadow: '0 2px 8px var(--primary-glow)'
                }}
              >
                <Send size={13} />
                Try in Chat
              </button>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: '1rem',
            borderTop: '1px solid var(--border-light)'
          }}
        >
          <span style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>
            💡 You can also manually switch agents in the AI Chat dropdown at any time.
          </span>
          <button
            onClick={() => {
              setActiveTab('chat');
              handleClose();
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.6rem 1.2rem',
              borderRadius: '0.65rem',
              backgroundColor: 'var(--primary)',
              color: 'white',
              border: 'none',
              fontWeight: 700,
              fontSize: '0.825rem',
              cursor: 'pointer'
            }}
          >
            <span>Open AI Chat</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
