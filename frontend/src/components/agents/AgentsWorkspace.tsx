import React, { useState } from 'react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useChat } from '../../context/ChatContext';
import { api } from '../../services/api';
import MarkdownRenderer from '../common/MarkdownRenderer';
import {
  Bot,
  Calendar,
  Search,
  FileText,
  Code,
  FileEdit,
  Gamepad2,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Zap,
  Layers,
  BarChart3,
  Copy,
  Download,
  MessageSquare,
  X,
  Play,
  Check,
  ExternalLink,
  ShieldCheck,
  Cpu,
  Clock,
  Terminal,
  ChevronRight,
  Filter
} from 'lucide-react';

interface SpecializedAgent {
  id: string;
  name: string;
  role: string;
  category: string;
  desc: string;
  icon: React.ReactNode;
  accentColor: string;
  status: string;
  model: string;
  capabilities: string[];
  targetTab: any;
  presets: string[];
  inputConfig?: Array<{
    key: string;
    label: string;
    placeholder?: string;
    type?: 'text' | 'textarea' | 'select';
    options?: string[];
  }>;
}

const AGENTS: SpecializedAgent[] = [
  {
    id: 'orchestrator',
    name: 'AI Orchestrator',
    role: 'Central Fleet Coordinator & Intent Router',
    category: 'Core',
    desc: 'Analyzes user prompts, determines the optimal specialized sub-agent, coordinates tool calling, and synthesizes multi-step execution plans.',
    icon: <Bot size={24} color="#6366F1" />,
    accentColor: '#6366F1',
    status: 'Active (Always-On)',
    model: 'Gemini Flash Live',
    capabilities: ['Autonomous Intent Routing', 'Sub-Agent Delegation', 'Tool Calling Orchestration', 'Multi-Step Execution'],
    targetTab: 'chat',
    presets: [
      'Architect a scalable cloud SaaS backend with micro-agents and real-time telemetry',
      'Analyze and coordinate dependencies for upcoming sprint milestone deliverables',
      'Synthesize customer research, backend tasks, and calendar events for new feature'
    ],
    inputConfig: [
      { key: 'goal', label: 'Primary Goal / Workflow', placeholder: 'e.g. Design full feature architecture and coordinate sub-agents', type: 'textarea' },
      { key: 'mode', label: 'Execution Mode', type: 'select', options: ['Autonomous Multi-Step', 'Direct Response', 'Tool Chain Planner'] }
    ]
  },
  {
    id: 'coding',
    name: 'Senior Developer Agent',
    role: 'Code Synthesis, Architecture & Diagnostics',
    category: 'Engineering',
    desc: 'Generates robust TypeScript, Python, and SQL solutions, analyzes complex stack traces, optimizes queries, and writes unit tests.',
    icon: <Code size={24} color="#8B5CF6" />,
    accentColor: '#8B5CF6',
    status: 'Active',
    model: 'Gemini Flash Live',
    capabilities: ['Full-Stack Code Synthesis', 'Error Trace Diagnostics', 'SQL Architecture & Indexes', 'Unit Test Generation'],
    targetTab: 'coding',
    presets: [
      'Generate a type-safe TypeScript API client with exponential backoff and retry',
      'Debug complex async/await race condition in Python FastAPI backend',
      'Write optimized PostgreSQL query with indexing strategy for event telemetry',
      'Architect a reactive state management pattern with optimistic UI updates'
    ],
    inputConfig: [
      { key: 'language', label: 'Language / Framework', placeholder: 'TypeScript, Python, SQL, React, FastAPI...', type: 'text' },
      { key: 'task_type', label: 'Task Objective', type: 'select', options: ['Code Synthesis & Architecture', 'Debug Stack Trace', 'Query Optimization & Indexing', 'Unit Test Suite'] },
      { key: 'code', label: 'Code Snippet / Context', placeholder: 'Paste existing code or schema here...', type: 'textarea' },
      { key: 'error_trace', label: 'Error / Stack Trace (Optional)', placeholder: 'Paste traceback or console error...', type: 'textarea' }
    ]
  },
  {
    id: 'researcher',
    name: 'Deep Researcher Agent',
    role: 'Empirical Knowledge Synthesis & Verified Citations',
    category: 'Research',
    desc: 'Gathers deep academic and empirical insights, structures verified citations, analyzes counter-arguments, and compiles executive research dossiers.',
    icon: <Search size={24} color="#06B6D4" />,
    accentColor: '#06B6D4',
    status: 'Active',
    model: 'Gemini Flash Live',
    capabilities: ['Topic Synthesis', 'Verified Source Citations', 'Executive Research Dossiers', 'Trade-off Analysis'],
    targetTab: 'research',
    presets: [
      'Breakthroughs in multi-agent LLM systems and token optimization in 2026',
      'Vector database retrieval benchmarks: HNSW vs GraphRAG comparison',
      'Cognitive micro-breaks and knowledge worker productivity metrics',
      'Decentralized identity architecture using WebAuthn & passkeys'
    ],
    inputConfig: [
      { key: 'depth', label: 'Research Depth', type: 'select', options: ['Comprehensive Dossier', 'Executive Briefing', 'Comparative Trade-offs', 'Academic Review'] },
      { key: 'focus_area', label: 'Domain Focus', placeholder: 'e.g. State of the Art (2026), Empirical Benchmarks, Enterprise Architecture', type: 'text' }
    ]
  },
  {
    id: 'scheduler',
    name: 'Smart Scheduler Agent',
    role: 'Calendar & Time Optimization',
    category: 'Productivity',
    desc: 'Parses meeting requests, checks real-time calendar conflicts, optimizes timeblocks, and creates structured calendar events.',
    icon: <Calendar size={24} color="#7C3AED" />,
    accentColor: '#7C3AED',
    status: 'Active',
    model: 'Gemini Flash Live',
    capabilities: ['Event Creation', 'Overlap & Conflict Detection', 'Timeblock Optimization', 'Smart Reminders'],
    targetTab: 'calendar',
    presets: [
      'Schedule a 45-minute Q3 Architecture Alignment sync tomorrow at 3:00 PM',
      'Find the best 1-hour deep work focus block on Friday afternoon',
      'Set up an urgent Client Sprint Review meeting on next Monday at 10:00 AM'
    ],
    inputConfig: [
      { key: 'title', label: 'Meeting / Event Title', placeholder: 'e.g. Architecture Alignment Sync', type: 'text' },
      { key: 'datetime', label: 'Requested Date & Time', placeholder: 'e.g. Tomorrow at 3:00 PM', type: 'text' },
      { key: 'attendees', label: 'Attendees (Emails)', placeholder: 'alex.mercer@chatvj.ai, team@chatvj.ai', type: 'text' },
      { key: 'duration', label: 'Duration', type: 'select', options: ['30 Minutes', '45 Minutes', '60 Minutes', '90 Minutes'] }
    ]
  },
  {
    id: 'summarizer',
    name: 'Document Intelligence Summarizer',
    role: 'RAG & Text Analysis',
    category: 'Documents',
    desc: 'Extracts key points, financial tables, and core arguments from uploaded PDFs, DOCX, TXT, and CSV documents.',
    icon: <FileText size={24} color="#EC4899" />,
    accentColor: '#EC4899',
    status: 'Active',
    model: 'Gemini Flash Live',
    capabilities: ['PDF / DOCX Parsing', 'Semantic Document Q&A', 'Action Item Extraction', 'Executive Summary'],
    targetTab: 'documents',
    presets: [
      'Extract all action items, owners, and deadlines from meeting transcript',
      'Generate a 3-bullet executive summary with financial table highlights',
      'Compare core arguments and identify risks from uploaded technical report'
    ],
    inputConfig: [
      { key: 'style', label: 'Summary Format', type: 'select', options: ['Executive Takeaways + Action Items', 'Bullet Points & Metrics', 'Detailed Analysis'] },
      { key: 'text_snippet', label: 'Document Text / Content', placeholder: 'Paste text or transcript to summarize...', type: 'textarea' }
    ]
  },
  {
    id: 'writing',
    name: 'Executive Writing Agent',
    role: 'Professional Communication',
    category: 'Writing',
    desc: 'Drafts high-stakes client updates, emails, blog posts, and LinkedIn announcements with perfect tone calibration.',
    icon: <FileEdit size={24} color="#3B82F6" />,
    accentColor: '#3B82F6',
    status: 'Active',
    model: 'Gemini Flash Live',
    capabilities: ['Email Drafting', 'Tone Modulation', 'Investor Updates', 'Strategic Announcements'],
    targetTab: 'tools',
    presets: [
      'Draft an executive Q3 roadmap update for board members & stakeholders',
      'Write a persuasive proposal for adopting multi-agent productivity automation',
      'Draft a high-priority incident postmortem memo with corrective actions'
    ],
    inputConfig: [
      { key: 'tone', label: 'Tone of Voice', type: 'select', options: ['Executive & Polished', 'Persuasive & Direct', 'Warm & Collaborative', 'Formal Business'] },
      { key: 'format', label: 'Format Type', type: 'select', options: ['Strategic Memo', 'Client Update Email', 'LinkedIn Thought Leadership', 'Product Announcement'] },
      { key: 'audience', label: 'Target Audience', placeholder: 'e.g. Board Members, Enterprise Clients, Engineering Team', type: 'text' },
      { key: 'key_points', label: 'Key Points to Include', placeholder: 'List specific metrics, milestones, or deadlines...', type: 'textarea' }
    ]
  },
  {
    id: 'bi_analyst',
    name: 'Data & Business Intelligence Agent',
    role: 'KPI Modeling & Strategic Analytics',
    category: 'Analytics',
    desc: 'Analyzes complex datasets, generates KPI summaries, models scenario projections, and suggests high-ROI business initiatives.',
    icon: <BarChart3 size={24} color="#10B981" />,
    accentColor: '#10B981',
    status: 'Active',
    model: 'Gemini Flash Live',
    capabilities: ['KPI Modeling', 'Financial Projections', 'Data Synthesis', 'Scenario Analysis'],
    targetTab: 'tools',
    presets: [
      'Analyze SaaS churn reduction strategies with quantitative ROI estimates',
      'Model customer acquisition cost (CAC) vs Lifetime Value (LTV) projections',
      'Create a quarterly OKR performance dashboard breakdown'
    ],
    inputConfig: [
      { key: 'metrics', label: 'Key Focus Metrics', placeholder: 'e.g. CAC, LTV, ARR Churn, Conversion Rate', type: 'text' },
      { key: 'data', label: 'Data Points / Business Scenario', placeholder: 'Provide metrics, financial numbers, or conversion logs...', type: 'textarea' }
    ]
  },
  {
    id: 'game',
    name: 'Cognitive Break Room & Wellness',
    role: 'Wellness & Mental Refresh',
    category: 'Wellness',
    desc: 'Quick 3-minute brain sharpening challenges including Memory Grid, Math Blitz, Word Anagrams, and Focus recharge routines.',
    icon: <Gamepad2 size={24} color="#F59E0B" />,
    accentColor: '#F59E0B',
    status: 'Active',
    model: 'Gemini Flash Live',
    capabilities: ['Mental Math Speed', 'Memory Grid', 'Focus Recharge', 'Cognitive Warmup'],
    targetTab: 'game',
    presets: [
      'Start a 3-minute mental math agility challenge',
      'Generate a fast logic puzzle to reset cognitive focus',
      'Give me a 2-minute breathing and screen-fatigue reset guide'
    ],
    inputConfig: [
      { key: 'activity', label: 'Activity Type', type: 'select', options: ['Mental Math Blitz', 'Logic Brain Teaser', 'Focus & Breathing Reset', 'Memory Challenge'] }
    ]
  }
];

const CATEGORIES = ['All', 'Core', 'Engineering', 'Research', 'Productivity', 'Writing', 'Analytics', 'Wellness'];

export default function AgentsWorkspace() {
  const { setActiveTab, addToast } = useWorkspace();
  const { setSelectedAgent, sendMessage } = useChat();

  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Studio Modal State
  const [studioAgent, setStudioAgent] = useState<SpecializedAgent | null>(null);
  const [studioPrompt, setStudioPrompt] = useState('');
  const [studioInputs, setStudioInputs] = useState<Record<string, any>>({});
  const [isExecuting, setIsExecuting] = useState(false);
  const [studioResult, setStudioResult] = useState<string | null>(null);
  const [studioMeta, setStudioMeta] = useState<any | null>(null);
  const [copied, setCopied] = useState(false);

  const filteredAgents = AGENTS.filter(ag => {
    const matchesCat = activeCategory === 'All' || ag.category === activeCategory;
    const matchesSearch =
      ag.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ag.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ag.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ag.capabilities.some(c => c.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  const handleOpenStudio = (agent: SpecializedAgent, initialPrompt?: string) => {
    setStudioAgent(agent);
    setStudioPrompt(initialPrompt || agent.presets[0] || '');
    setStudioInputs({});
    setStudioResult(null);
    setStudioMeta(null);
  };

  const handleCloseStudio = () => {
    setStudioAgent(null);
    setStudioResult(null);
    setStudioMeta(null);
    setIsExecuting(false);
  };

  const handleInputChange = (key: string, value: any) => {
    setStudioInputs(prev => ({ ...prev, [key]: value }));
  };

  const handleExecuteStudio = async () => {
    if (!studioAgent || (!studioPrompt.trim() && Object.keys(studioInputs).length === 0) || isExecuting) return;

    setIsExecuting(true);
    setStudioResult(null);
    setStudioMeta(null);

    const startTime = Date.now();
    try {
      const res = await api.executeAgent(
        studioAgent.id,
        studioPrompt || `Execute specialized workflow for ${studioAgent.name}`,
        studioInputs,
        'gemini-flash-latest'
      );

      const latencyMs = Date.now() - startTime;
      if (res && (res.result || res.content)) {
        setStudioResult(res.result || res.content);
        setStudioMeta({
          model: res.model || 'gemini-flash-latest (Google Gemini API)',
          latency: `${latencyMs}ms`,
          is_live: res.is_live ?? true,
          agent_name: res.agent_name || studioAgent.name
        });
        addToast({
          title: 'Execution Complete',
          message: `${studioAgent.name} generated response successfully.`,
          type: 'success'
        });
      }
    } catch {
      addToast({
        title: 'Execution Failed',
        message: 'Could not complete agent request.',
        type: 'error'
      });
    } finally {
      setIsExecuting(false);
    }
  };

  const handleCopyResult = () => {
    if (!studioResult) return;
    navigator.clipboard.writeText(studioResult);
    setCopied(true);
    addToast({ title: 'Copied to clipboard', type: 'info' });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadResult = () => {
    if (!studioResult || !studioAgent) return;
    const blob = new Blob([studioResult], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${studioAgent.id}_output_${Date.now()}.md`;
    a.click();
    addToast({ title: 'Report downloaded', type: 'success' });
  };

  const handleSendToChat = () => {
    if (!studioResult || !studioAgent) return;
    sendMessage(`Output from ${studioAgent.name}:\n\n${studioResult}`);
    setSelectedAgent(studioAgent.id);
    handleCloseStudio();
    setActiveTab('chat');
  };

  const handleDirectLaunchToWorkspace = (agent: SpecializedAgent) => {
    setSelectedAgent(agent.id);
    setActiveTab(agent.targetTab);
  };

  return (
    <div className="view-container">
      {/* Top Banner with Fleet Telemetry */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.12), rgba(6, 182, 212, 0.08), var(--bg-card))',
          border: '1px solid var(--border-light)',
          borderRadius: '1.25rem',
          padding: '1.75rem 2rem',
          marginBottom: '1.5rem',
          boxShadow: 'var(--shadow-sm)',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
              <div
                style={{
                  padding: '0.45rem',
                  borderRadius: '0.75rem',
                  backgroundColor: 'rgba(99, 102, 241, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Layers size={22} color="var(--primary)" />
              </div>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, margin: 0 }}>Specialized AI Agents Hub</h2>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: '680px', margin: 0 }}>
              Launch dedicated autonomous agent studios powered by real-time Google Gemini. Execute complex multi-step code synthesis, deep research, calendar scheduling, and strategic writing.
            </p>
          </div>

          {/* Telemetry Stats Pills */}
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <div
              style={{
                backgroundColor: 'var(--bg-subtle)',
                border: '1px solid var(--border-light)',
                borderRadius: '0.85rem',
                padding: '0.6rem 1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem'
              }}
            >
              <Cpu size={16} color="var(--primary)" />
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', fontWeight: 600 }}>Active Fleet</div>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)' }}>8 Agents Online</div>
              </div>
            </div>

            <div
              style={{
                backgroundColor: 'var(--bg-subtle)',
                border: '1px solid var(--border-light)',
                borderRadius: '0.85rem',
                padding: '0.6rem 1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem'
              }}
            >
              <Zap size={16} color="#10B981" />
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', fontWeight: 600 }}>AI Core Engine</div>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#10B981' }}>Gemini Flash (Live)</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.5rem'
        }}
      >
        {/* Category Pills */}
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              style={{
                padding: '0.45rem 1rem',
                borderRadius: '2rem',
                fontSize: '0.825rem',
                fontWeight: 600,
                border: '1px solid var(--border-light)',
                backgroundColor: activeCategory === cat ? 'var(--primary)' : 'var(--bg-card)',
                color: activeCategory === cat ? 'white' : 'var(--text-muted)',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-light)',
            borderRadius: '0.75rem',
            padding: '0.45rem 0.85rem',
            minWidth: '240px'
          }}
        >
          <Search size={16} color="var(--text-dim)" />
          <input
            type="text"
            placeholder="Search agents or capabilities..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{
              border: 'none',
              outline: 'none',
              background: 'transparent',
              fontSize: '0.85rem',
              color: 'var(--text-main)',
              width: '100%'
            }}
          />
        </div>
      </div>

      {/* Agents Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.25rem' }}>
        {filteredAgents.map(ag => (
          <div
            key={ag.id}
            style={{
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-light)',
              borderRadius: '1.25rem',
              padding: '1.5rem',
              boxShadow: 'var(--shadow-xs)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              position: 'relative',
              transition: 'transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease'
            }}
          >
            <div>
              {/* Header Icon + Live Status */}
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
                <div
                  style={{
                    padding: '0.65rem',
                    backgroundColor: 'var(--bg-subtle)',
                    borderRadius: '0.85rem',
                    border: '1px solid var(--border-light)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  {ag.icon}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      color: 'var(--success)',
                      backgroundColor: 'rgba(16, 185, 129, 0.12)',
                      padding: '0.2rem 0.55rem',
                      borderRadius: '2rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.3rem'
                    }}
                  >
                    <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--success)' }}></div>
                    {ag.status}
                  </span>
                </div>
              </div>

              {/* Title & Role */}
              <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--text-main)', marginBottom: '0.2rem' }}>
                {ag.name}
              </div>
              <div style={{ fontSize: '0.775rem', fontWeight: 600, color: ag.accentColor, marginBottom: '0.6rem' }}>
                {ag.role}
              </div>

              <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: '1rem' }}>
                {ag.desc}
              </p>

              {/* Capabilities */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '1.25rem' }}>
                {ag.capabilities.map((cap, idx) => (
                  <span
                    key={idx}
                    style={{
                      fontSize: '0.675rem',
                      padding: '0.2rem 0.5rem',
                      borderRadius: '0.4rem',
                      backgroundColor: 'var(--bg-subtle)',
                      color: 'var(--text-main)',
                      fontWeight: 500,
                      border: '1px solid var(--border-light)'
                    }}
                  >
                    {cap}
                  </span>
                ))}
              </div>
            </div>

            {/* Action Buttons: Open Studio & Direct Launch */}
            <div style={{ display: 'flex', gap: '0.5rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-light)' }}>
              <button
                onClick={() => handleOpenStudio(ag)}
                style={{
                  flex: 1,
                  padding: '0.65rem 1rem',
                  backgroundColor: 'var(--primary)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.75rem',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.45rem',
                  boxShadow: '0 4px 12px var(--primary-glow)'
                }}
              >
                <Sparkles size={15} />
                <span>Launch Studio</span>
              </button>

              <button
                onClick={() => handleDirectLaunchToWorkspace(ag)}
                title="Go to Dedicated Tab"
                style={{
                  padding: '0.65rem 0.85rem',
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--text-main)',
                  border: '1px solid var(--border-light)',
                  borderRadius: '0.75rem',
                  fontWeight: 600,
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <ExternalLink size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* FULL AGENT STUDIO MODAL / WORKBENCH */}
      {studioAgent && (
        <div
          className="modal-overlay"
          onClick={handleCloseStudio}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem'
          }}
        >
          <div
            className="modal-content"
            onClick={e => e.stopPropagation()}
            style={{
              maxWidth: '920px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-light)',
              borderRadius: '1.5rem',
              padding: '2rem',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.4)'
            }}
          >
            {/* Modal Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '1.5rem',
                paddingBottom: '1rem',
                borderBottom: '1px solid var(--border-light)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                <div
                  style={{
                    padding: '0.75rem',
                    backgroundColor: 'var(--bg-subtle)',
                    borderRadius: '1rem',
                    border: '1px solid var(--border-light)'
                  }}
                >
                  {studioAgent.icon}
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>{studioAgent.name} Studio</h3>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        backgroundColor: 'rgba(16, 185, 129, 0.12)',
                        color: 'var(--success)',
                        padding: '0.15rem 0.5rem',
                        borderRadius: '1rem'
                      }}
                    >
                      ● Live Gemini
                    </span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '0.2rem 0 0' }}>
                    {studioAgent.role} &middot; Real-time AI execution
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <button
                  onClick={() => handleDirectLaunchToWorkspace(studioAgent)}
                  style={{
                    padding: '0.45rem 0.75rem',
                    borderRadius: '0.65rem',
                    backgroundColor: 'var(--bg-subtle)',
                    color: 'var(--text-main)',
                    border: '1px solid var(--border-light)',
                    fontSize: '0.775rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem'
                  }}
                >
                  <span>Open Tab</span>
                  <ExternalLink size={13} />
                </button>
                <button
                  onClick={handleCloseStudio}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-dim)',
                    cursor: 'pointer',
                    padding: '0.4rem'
                  }}
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Studio Workspace Layout */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' }}>
              {/* Left Column: Form & Presets */}
              <div>
                {/* Presets Selection */}
                <div style={{ marginBottom: '1.25rem' }}>
                  <label style={{ display: 'block', fontSize: '0.775rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                    Instant Task Presets
                  </label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    {studioAgent.presets.map((preset, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setStudioPrompt(preset);
                        }}
                        style={{
                          textAlign: 'left',
                          padding: '0.6rem 0.85rem',
                          borderRadius: '0.65rem',
                          backgroundColor: studioPrompt === preset ? 'rgba(99, 102, 241, 0.12)' : 'var(--bg-subtle)',
                          border: `1px solid ${studioPrompt === preset ? 'var(--primary)' : 'var(--border-light)'}`,
                          color: 'var(--text-main)',
                          fontSize: '0.8rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.5rem',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        <span style={{ lineHeight: 1.4 }}>{preset}</span>
                        <ChevronRight size={14} color="var(--text-dim)" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom Instruction Prompt Input */}
                <div style={{ marginBottom: '1.25rem' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                    Task Instruction / Prompt
                  </label>
                  <textarea
                    rows={3}
                    placeholder={`Instruct ${studioAgent.name}...`}
                    value={studioPrompt}
                    onChange={e => setStudioPrompt(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      borderRadius: '0.75rem',
                      border: '1px solid var(--border-light)',
                      backgroundColor: 'var(--bg-subtle)',
                      color: 'var(--text-main)',
                      fontSize: '0.875rem',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                {/* Agent-Specific Parameter Inputs */}
                {studioAgent.inputConfig && studioAgent.inputConfig.length > 0 && (
                  <div
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      borderRadius: '0.85rem',
                      padding: '1rem',
                      border: '1px solid var(--border-light)',
                      marginBottom: '1.25rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.85rem'
                    }}
                  >
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase' }}>
                      Specialized Agent Parameters
                    </div>

                    {studioAgent.inputConfig.map(inp => (
                      <div key={inp.key}>
                        <label style={{ display: 'block', fontSize: '0.775rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                          {inp.label}
                        </label>
                        {inp.type === 'textarea' ? (
                          <textarea
                            rows={3}
                            placeholder={inp.placeholder}
                            value={studioInputs[inp.key] || ''}
                            onChange={e => handleInputChange(inp.key, e.target.value)}
                            style={{
                              width: '100%',
                              padding: '0.6rem 0.85rem',
                              borderRadius: '0.6rem',
                              border: '1px solid var(--border-light)',
                              backgroundColor: 'var(--bg-card)',
                              color: 'var(--text-main)',
                              fontSize: '0.825rem',
                              boxSizing: 'border-box'
                            }}
                          />
                        ) : inp.type === 'select' ? (
                          <select
                            value={studioInputs[inp.key] || inp.options?.[0]}
                            onChange={e => handleInputChange(inp.key, e.target.value)}
                            style={{
                              width: '100%',
                              padding: '0.55rem 0.75rem',
                              borderRadius: '0.6rem',
                              border: '1px solid var(--border-light)',
                              backgroundColor: 'var(--bg-card)',
                              color: 'var(--text-main)',
                              fontSize: '0.825rem'
                            }}
                          >
                            {inp.options?.map(opt => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            placeholder={inp.placeholder}
                            value={studioInputs[inp.key] || ''}
                            onChange={e => handleInputChange(inp.key, e.target.value)}
                            style={{
                              width: '100%',
                              padding: '0.6rem 0.85rem',
                              borderRadius: '0.6rem',
                              border: '1px solid var(--border-light)',
                              backgroundColor: 'var(--bg-card)',
                              color: 'var(--text-main)',
                              fontSize: '0.825rem',
                              boxSizing: 'border-box'
                            }}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Execute Button */}
                <button
                  onClick={handleExecuteStudio}
                  disabled={isExecuting || (!studioPrompt.trim() && Object.keys(studioInputs).length === 0)}
                  style={{
                    width: '100%',
                    padding: '0.85rem 1.5rem',
                    backgroundColor: 'var(--primary)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.85rem',
                    fontWeight: 700,
                    fontSize: '0.95rem',
                    cursor: isExecuting || (!studioPrompt.trim() && Object.keys(studioInputs).length === 0) ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    boxShadow: '0 4px 15px var(--primary-glow)'
                  }}
                >
                  {isExecuting ? (
                    <>
                      <Sparkles size={18} className="animate-spin" />
                      <span>Synthesizing with Gemini AI...</span>
                    </>
                  ) : (
                    <>
                      <Play size={17} fill="white" />
                      <span>Execute {studioAgent.name}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Right Column: Execution Output Canvas */}
              <div
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderRadius: '1.25rem',
                  border: '1px solid var(--border-light)',
                  padding: '1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  minHeight: '420px',
                  maxHeight: '620px'
                }}
              >
                {/* Output Header */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingBottom: '0.75rem',
                    borderBottom: '1px solid var(--border-light)',
                    marginBottom: '1rem'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Terminal size={16} color="var(--primary)" />
                    <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Studio Output Canvas</span>
                  </div>

                  {studioResult && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <button className="action-icon-btn" onClick={handleCopyResult} title="Copy Output">
                        {copied ? <Check size={15} color="var(--success)" /> : <Copy size={15} />}
                      </button>
                      <button className="action-icon-btn" onClick={handleDownloadResult} title="Download Report">
                        <Download size={15} />
                      </button>
                      <button className="action-icon-btn" onClick={handleSendToChat} title="Send to Chat">
                        <MessageSquare size={15} color="var(--primary)" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Output Body */}
                <div style={{ flex: 1, overflowY: 'auto', paddingRight: '0.25rem' }}>
                  {isExecuting ? (
                    <div style={{ padding: '4rem 1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                      <div className="welcome-icon-glow" style={{ margin: '0 auto 1.25rem' }}>
                        <Sparkles size={28} className="animate-spin" />
                      </div>
                      <h4 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                        {studioAgent.name} is Reasoning...
                      </h4>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)', maxWidth: '320px', margin: '0 auto' }}>
                        Analyzing parameters, accessing real-time models, and generating response.
                      </p>
                    </div>
                  ) : studioResult ? (
                    <div>
                      <MarkdownRenderer content={studioResult} />
                    </div>
                  ) : (
                    <div style={{ padding: '4rem 1.5rem', textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.875rem' }}>
                      <Bot size={36} color="var(--text-dim)" style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                      <div style={{ fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                        Ready for Execution
                      </div>
                      <p style={{ fontSize: '0.8rem', maxWidth: '280px', margin: '0 auto' }}>
                        Select a preset or customize parameters on the left and click &ldquo;Execute {studioAgent.name}&rdquo;.
                      </p>
                    </div>
                  )}
                </div>

                {/* Telemetry Footer */}
                {studioMeta && (
                  <div
                    style={{
                      marginTop: '1rem',
                      paddingTop: '0.75rem',
                      borderTop: '1px solid var(--border-light)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: '0.725rem',
                      color: 'var(--text-dim)'
                    }}
                  >
                    <span>Model: <strong style={{ color: 'var(--primary)' }}>{studioMeta.model}</strong></span>
                    <span>Latency: <strong>{studioMeta.latency}</strong></span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
