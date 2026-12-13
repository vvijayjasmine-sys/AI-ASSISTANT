import React, { useState } from 'react';
import { useChat } from '../../context/ChatContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import { api } from '../../services/api';
import MarkdownRenderer from '../common/MarkdownRenderer';
import {
  FileEdit,
  Code,
  Calendar,
  Sparkles,
  Languages,
  BookOpen,
  Copy,
  Download,
  MessageSquare,
  ArrowRight,
  RotateCcw,
  Check,
  Zap,
  Share2,
  FileCheck,
  Send,
  Layers,
  HelpCircle,
  FileSpreadsheet,
  Cpu
} from 'lucide-react';

const CATEGORIES = ['All', 'Writing', 'Productivity', 'Developer', 'Learning', 'Language'];

interface ToolItem {
  id: string;
  title: string;
  category: string;
  desc: string;
  icon: React.ReactNode;
  accentColor: string;
  presets: Array<{
    title: string;
    values: Record<string, any>;
  }>;
  inputs: Array<{
    key: string;
    label: string;
    placeholder?: string;
    type?: 'text' | 'textarea' | 'select';
    options?: string[];
  }>;
}

const TOOLS: ToolItem[] = [
  {
    id: 'email_writer',
    title: 'Executive Email Writer',
    category: 'Writing',
    desc: 'Draft strategic project updates, client follow-ups, and executive communications.',
    icon: <FileEdit size={22} color="#6366F1" />,
    accentColor: '#6366F1',
    presets: [
      {
        title: '📊 Q3 Milestone Roadmap Update',
        values: {
          recipient: 'Leadership Team & Stakeholders',
          topic: 'Q3 Product Architecture & Milestone Completion',
          key_points: 'Multi-agent orchestration completed integration testing. 99.8% uptime achieved. Next review meeting scheduled for tomorrow 3 PM.',
          tone: 'Professional & Executive'
        }
      },
      {
        title: '🤝 Enterprise Client Pitch & Follow-up',
        values: {
          recipient: 'Enterprise Decision Maker',
          topic: 'ChatVJ Enterprise Productivity Suite Partnership',
          key_points: 'Autonomous multi-agent dispatch, 3.4x throughput increase, zero-setup Firebase cloud storage.',
          tone: 'Persuasive & Direct'
        }
      },
      {
        title: '⚡ Critical Incident Postmortem',
        values: {
          recipient: 'Engineering & Operations',
          topic: 'Postmortem: Service Latency Optimization',
          key_points: 'Root cause identified and resolved in 14 minutes. Fallback models deployed. Zero data loss.',
          tone: 'Formal & Direct'
        }
      }
    ],
    inputs: [
      { key: 'recipient', label: 'Recipient', placeholder: 'e.g. Stakeholders, Alex, Enterprise Client' },
      { key: 'topic', label: 'Topic / Subject', placeholder: 'e.g. Q3 Roadmap Review' },
      { key: 'key_points', label: 'Key Points to Include', placeholder: 'Milestone achievements, next review deadline, metrics...', type: 'textarea' },
      { key: 'tone', label: 'Tone', type: 'select', options: ['Professional & Executive', 'Persuasive & Direct', 'Warm & Collaborative', 'Formal & Concise'] }
    ]
  },
  {
    id: 'proposal_writer',
    title: 'Business Proposal Architect',
    category: 'Writing',
    desc: 'Craft high-converting project proposals, scope definitions, and ROI pitches.',
    icon: <FileCheck size={22} color="#3B82F6" />,
    accentColor: '#3B82F6',
    presets: [
      {
        title: '🚀 Cloud SaaS Migration Proposal',
        values: {
          title: 'Enterprise Cloud Infrastructure Modernization',
          client: 'Acme Global Enterprises',
          budget: '$75,000 / 3-Month Sprint',
          scope: 'Migrate legacy microservices to autonomous agentic workflows with real-time vector retrieval.'
        }
      }
    ],
    inputs: [
      { key: 'title', label: 'Proposal Title', placeholder: 'e.g. AI-Powered Workflow Modernization' },
      { key: 'client', label: 'Target Client / Partner', placeholder: 'e.g. Acme Global Enterprises' },
      { key: 'budget', label: 'Budget / Timeline', placeholder: 'e.g. $50k / 6 Weeks' },
      { key: 'scope', label: 'Scope & Core Deliverables', placeholder: 'Detail project goals, technologies, and expected outcomes...', type: 'textarea' }
    ]
  },
  {
    id: 'linkedin_post',
    title: 'LinkedIn Thought Leadership',
    category: 'Writing',
    desc: 'Draft viral, high-engagement LinkedIn posts, announcements, and frameworks.',
    icon: <Share2 size={22} color="#06B6D4" />,
    accentColor: '#06B6D4',
    presets: [
      {
        title: '🧠 5 Lessons from Multi-Agent Systems',
        values: {
          topic: 'Why single LLM prompts fail and multi-agent fleets win',
          hook: 'Contrarian insight on AI productivity',
          tone: 'Thought Leadership',
          key_takeaways: 'Specialized domain prompts beat monolithic chains. Asynchronous task execution is the future.'
        }
      }
    ],
    inputs: [
      { key: 'topic', label: 'Post Topic', placeholder: 'e.g. The Future of Autonomous Multi-Agent Workspaces' },
      { key: 'hook', label: 'Opening Hook Style', type: 'select', options: ['Contrarian Insight', 'Story / Lesson Learned', 'Data / Benchmark Highlight', 'Question / Challenge'] },
      { key: 'tone', label: 'Tone', type: 'select', options: ['Thought Leadership', 'Actionable & Practical', 'Storytelling & Inspiring'] },
      { key: 'key_takeaways', label: 'Key Takeaways / Bullets', placeholder: 'Main points you want readers to remember...', type: 'textarea' }
    ]
  },
  {
    id: 'grammar_fixer',
    title: 'Executive Tone & Grammar Enhancer',
    category: 'Writing',
    desc: 'Transform raw unpolished drafts into articulate, executive-grade copy.',
    icon: <Sparkles size={22} color="#EC4899" />,
    accentColor: '#EC4899',
    presets: [
      {
        title: '✨ Polish Informal Draft to Executive Memo',
        values: {
          text: 'Hey team so basically we need to hurry up on the backend release by friday because the client wants to see the demo and we cant afford any bugs so test it good.',
          tone: 'Executive & Polished'
        }
      }
    ],
    inputs: [
      { key: 'text', label: 'Raw Draft to Polish', placeholder: 'Paste unpolished text or email draft...', type: 'textarea' },
      { key: 'tone', label: 'Target Tone', type: 'select', options: ['Executive & Polished', 'Persuasive & Confident', 'Diplomatic & Tactful', 'Concise & Direct'] }
    ]
  },
  {
    id: 'code_explainer',
    title: 'Code Explainer & Diagnostics',
    category: 'Developer',
    desc: 'Break down complex functions, algorithms, and debug stack traces.',
    icon: <Code size={22} color="#8B5CF6" />,
    accentColor: '#8B5CF6',
    presets: [
      {
        title: '🐍 Python Async Task Queue Analysis',
        values: {
          language: 'Python',
          code: 'async def worker(queue: asyncio.Queue):\n    while True:\n        task = await queue.get()\n        await process_task(task)\n        queue.task_done()',
          detail_level: 'In-Depth'
        }
      }
    ],
    inputs: [
      { key: 'language', label: 'Language', placeholder: 'Python, TypeScript, SQL, Rust...' },
      { key: 'code', label: 'Code Snippet or Error Trace', placeholder: 'Paste code or stack trace here...', type: 'textarea' },
      { key: 'detail_level', label: 'Depth', type: 'select', options: ['Standard', 'In-Depth', 'Beginner Friendly'] }
    ]
  },
  {
    id: 'sql_generator',
    title: 'SQL & Database Query Architect',
    category: 'Developer',
    desc: 'Generate optimized SQL queries, indexing strategies, and execution plans.',
    icon: <FileSpreadsheet size={22} color="#10B981" />,
    accentColor: '#10B981',
    presets: [
      {
        title: '📊 Monthly User Task Completion Ranking',
        values: {
          dialect: 'PostgreSQL',
          requirement: 'Find top 10 users with highest task completion rate in the last 30 days with average completion time.',
          schema: 'users(id, name, email), tasks(id, user_id, status, created_at, completed_at)'
        }
      }
    ],
    inputs: [
      { key: 'dialect', label: 'SQL Dialect', type: 'select', options: ['PostgreSQL', 'SQLite', 'MySQL', 'Snowflake'] },
      { key: 'requirement', label: 'Query Goal', placeholder: 'e.g. Find top 5 users with highest tasks completed this month' },
      { key: 'schema', label: 'Table Schema (Optional)', placeholder: 'users(id, name), tasks(id, user_id, status)...', type: 'textarea' }
    ]
  },
  {
    id: 'meeting_notes',
    title: 'Meeting Minutes & Action Extractor',
    category: 'Productivity',
    desc: 'Convert transcripts or raw meeting notes into structured decisions & tasks.',
    icon: <Calendar size={22} color="#F59E0B" />,
    accentColor: '#F59E0B',
    presets: [
      {
        title: '📝 Sprint Planning Sync Minutes',
        values: {
          meeting_title: 'Sprint 12 Architecture & Release Planning',
          transcript: 'Alex presented the new Gemini Flash live integration. Sarah agreed to finalize Firebase test coverage by Thursday. Deployment target is set for Friday 4 PM.'
        }
      }
    ],
    inputs: [
      { key: 'meeting_title', label: 'Meeting Title', placeholder: 'e.g. Architecture Alignment Sync' },
      { key: 'transcript', label: 'Raw Notes / Transcript', placeholder: 'Paste unformatted meeting notes or transcript...', type: 'textarea' }
    ]
  },
  {
    id: 'daily_planner',
    title: 'AI Timeblocking Planner',
    category: 'Productivity',
    desc: 'Create an optimized Pomodoro daily schedule based on commitments.',
    icon: <Zap size={22} color="#10B981" />,
    accentColor: '#10B981',
    presets: [
      {
        title: '⏰ Deep Work & Client Review Day',
        values: {
          work_hours: '9:00 AM - 5:30 PM',
          focus_priority: 'Deep Coding & Architecture Review',
          tasks: '1. Review Gemini API candidate chain\n2. Integrate multi-agent studio workbench\n3. Client demo at 3 PM\n4. Write sprint report'
        }
      }
    ],
    inputs: [
      { key: 'work_hours', label: 'Working Window', placeholder: 'e.g. 9:00 AM - 6:00 PM' },
      { key: 'focus_priority', label: 'Primary Focus', placeholder: 'e.g. Deep Coding, Client Deliverables' },
      { key: 'tasks', label: 'Tasks & Deadlines', placeholder: 'List tasks you need to achieve today...', type: 'textarea' }
    ]
  },
  {
    id: 'translator',
    title: 'Multilingual Precision Translator',
    category: 'Language',
    desc: 'Translate technical and professional text with natural nuance.',
    icon: <Languages size={22} color="#F59E0B" />,
    accentColor: '#F59E0B',
    presets: [
      {
        title: '🌐 Professional French Translation',
        values: {
          target_language: 'French',
          text: 'We are excited to introduce our new enterprise AI productivity platform powered by multi-agent coordination.',
          tone: 'Formal Business'
        }
      }
    ],
    inputs: [
      { key: 'target_language', label: 'Target Language', placeholder: 'e.g. French, Spanish, German, Japanese, Tamil' },
      { key: 'text', label: 'Text to Translate', placeholder: 'Enter text to translate...', type: 'textarea' },
      { key: 'tone', label: 'Style', type: 'select', options: ['Natural', 'Formal Business', 'Casual'] }
    ]
  },
  {
    id: 'quiz_generator',
    title: 'Knowledge Quiz & Flashcards',
    category: 'Learning',
    desc: 'Generate multiple-choice retention quizzes on any technical topic.',
    icon: <BookOpen size={22} color="#3B82F6" />,
    accentColor: '#3B82F6',
    presets: [
      {
        title: '💡 Quantum Computing Retention Quiz',
        values: {
          topic: 'Quantum Superposition & Qubit Gates',
          difficulty: 'Medium'
        }
      }
    ],
    inputs: [
      { key: 'topic', label: 'Topic / Subject', placeholder: 'e.g. Quantum Computing, React Architecture' },
      { key: 'difficulty', label: 'Difficulty', type: 'select', options: ['Beginner', 'Medium', 'Advanced'] }
    ]
  }
];

export default function AIToolsHub() {
  const { sendMessage } = useChat();
  const { setActiveTab, addToast } = useWorkspace();

  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedTool, setSelectedTool] = useState<ToolItem>(TOOLS[0]);
  const [formInputs, setFormInputs] = useState<Record<string, any>>(TOOLS[0].presets[0]?.values || {});
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedResult, setGeneratedResult] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const filteredTools = TOOLS.filter(t => activeCategory === 'All' || t.category === activeCategory);

  const handleSelectTool = (tool: ToolItem) => {
    setSelectedTool(tool);
    setFormInputs(tool.presets[0]?.values || {});
    setGeneratedResult(null);
  };

  const handleInputChange = (key: string, val: any) => {
    setFormInputs(prev => ({ ...prev, [key]: val }));
  };

  const handleApplyPreset = (presetValues: Record<string, any>) => {
    setFormInputs(presetValues);
    addToast({ title: 'Preset Applied', message: 'Form fields populated. Click Generate.', type: 'info' });
  };

  const handleExecute = async () => {
    setIsGenerating(true);
    setGeneratedResult(null);
    try {
      const res = await api.executeTool(selectedTool.id, formInputs, 'gemini-flash-latest');
      const text = res?.result || res?.output || res?.content;
      if (text) {
        setGeneratedResult(text);
        addToast({ title: 'Generated Successfully', message: `${selectedTool.title} complete.`, type: 'success' });
      } else {
        throw new Error('No output returned');
      }
    } catch {
      addToast({ title: 'Tool Execution Failed', message: 'Could not complete request.', type: 'error' });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    if (!generatedResult) return;
    navigator.clipboard.writeText(generatedResult);
    setCopied(true);
    addToast({ title: 'Copied to clipboard', type: 'info' });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!generatedResult) return;
    const blob = new Blob([generatedResult], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedTool.id}_output_${Date.now()}.md`;
    a.click();
    addToast({ title: 'Output downloaded', type: 'success' });
  };

  const handleSendToChat = () => {
    if (!generatedResult) return;
    sendMessage(`Here is the output from ${selectedTool.title}:\n\n${generatedResult}`);
    setActiveTab('chat');
  };

  return (
    <div className="view-container">
      {/* Category Navigation Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
          marginBottom: '1.5rem'
        }}
      >
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              style={{
                padding: '0.45rem 1rem',
                borderRadius: '2rem',
                fontSize: '0.825rem',
                fontWeight: 700,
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

        <div style={{ fontSize: '0.775rem', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Cpu size={14} color="var(--primary)" />
          <span>Powered by <strong>Google Gemini Flash Live</strong></span>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' }}>
        {/* Left Column: Tool Selector & Configuration Form */}
        <div>
          {/* Tools Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
              gap: '0.75rem',
              marginBottom: '1.5rem'
            }}
          >
            {filteredTools.map(tool => {
              const isSelected = selectedTool.id === tool.id;
              return (
                <div
                  key={tool.id}
                  onClick={() => handleSelectTool(tool)}
                  style={{
                    backgroundColor: isSelected ? 'rgba(99, 102, 241, 0.12)' : 'var(--bg-card)',
                    border: `1.5px solid ${isSelected ? tool.accentColor : 'var(--border-light)'}`,
                    borderRadius: '1rem',
                    padding: '1rem',
                    cursor: 'pointer',
                    boxShadow: isSelected ? '0 4px 14px rgba(99, 102, 241, 0.2)' : 'var(--shadow-xs)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.75rem',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{ padding: '0.4rem', backgroundColor: 'var(--bg-subtle)', borderRadius: '0.6rem' }}>
                    {tool.icon}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-main)' }}>
                      {tool.title}
                    </div>
                    <div
                      style={{
                        fontSize: '0.75rem',
                        color: 'var(--text-muted)',
                        marginTop: '0.15rem',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                      }}
                    >
                      {tool.desc}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Form Configuration Box */}
          {selectedTool && (
            <div
              style={{
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-light)',
                borderRadius: '1.25rem',
                padding: '1.5rem',
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              {/* Tool Header */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  marginBottom: '1.25rem',
                  paddingBottom: '0.75rem',
                  borderBottom: '1px solid var(--border-light)'
                }}
              >
                <div style={{ padding: '0.5rem', backgroundColor: 'var(--bg-subtle)', borderRadius: '0.75rem' }}>
                  {selectedTool.icon}
                </div>
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>{selectedTool.title}</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '0.2rem 0 0' }}>
                    {selectedTool.desc}
                  </p>
                </div>
              </div>

              {/* Instant Presets Pills */}
              {selectedTool.presets && selectedTool.presets.length > 0 && (
                <div style={{ marginBottom: '1.25rem' }}>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.725rem',
                      fontWeight: 700,
                      color: 'var(--text-dim)',
                      textTransform: 'uppercase',
                      marginBottom: '0.4rem'
                    }}
                  >
                    Quick Templates & Presets (Click to prefill)
                  </label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    {selectedTool.presets.map((p, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleApplyPreset(p.values)}
                        style={{
                          textAlign: 'left',
                          padding: '0.5rem 0.75rem',
                          borderRadius: '0.6rem',
                          backgroundColor: 'var(--bg-subtle)',
                          border: '1px solid var(--border-light)',
                          color: 'var(--text-main)',
                          fontSize: '0.775rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between'
                        }}
                      >
                        <span>{p.title}</span>
                        <ArrowRight size={13} color="var(--text-dim)" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Dynamic Input Fields */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {selectedTool.inputs.map(inp => (
                  <div key={inp.key}>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                      {inp.label}
                    </label>

                    {inp.type === 'textarea' ? (
                      <textarea
                        rows={3}
                        placeholder={inp.placeholder}
                        value={formInputs[inp.key] || ''}
                        onChange={e => handleInputChange(inp.key, e.target.value)}
                        style={{
                          width: '100%',
                          padding: '0.7rem 0.875rem',
                          borderRadius: '0.65rem',
                          border: '1px solid var(--border-light)',
                          backgroundColor: 'var(--bg-subtle)',
                          color: 'var(--text-main)',
                          fontSize: '0.85rem',
                          outline: 'none',
                          boxSizing: 'border-box'
                        }}
                      />
                    ) : inp.type === 'select' ? (
                      <select
                        value={formInputs[inp.key] || inp.options?.[0]}
                        onChange={e => handleInputChange(inp.key, e.target.value)}
                        style={{
                          width: '100%',
                          padding: '0.65rem 0.85rem',
                          borderRadius: '0.65rem',
                          border: '1px solid var(--border-light)',
                          backgroundColor: 'var(--bg-subtle)',
                          color: 'var(--text-main)',
                          fontSize: '0.85rem'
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
                        value={formInputs[inp.key] || ''}
                        onChange={e => handleInputChange(inp.key, e.target.value)}
                        style={{
                          width: '100%',
                          padding: '0.65rem 0.875rem',
                          borderRadius: '0.65rem',
                          border: '1px solid var(--border-light)',
                          backgroundColor: 'var(--bg-subtle)',
                          color: 'var(--text-main)',
                          fontSize: '0.85rem',
                          boxSizing: 'border-box'
                        }}
                      />
                    )}
                  </div>
                ))}

                <button
                  onClick={handleExecute}
                  disabled={isGenerating}
                  style={{
                    padding: '0.8rem 1.5rem',
                    backgroundColor: selectedTool.accentColor || 'var(--primary)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.75rem',
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    cursor: isGenerating ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    marginTop: '0.5rem',
                    boxShadow: '0 4px 14px rgba(99, 102, 241, 0.3)'
                  }}
                >
                  <Sparkles size={16} className={isGenerating ? 'animate-spin' : ''} />
                  <span>{isGenerating ? 'Crafting Content with Gemini...' : `Generate with ${selectedTool.title}`}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Output Preview Canvas */}
        <div
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-light)',
            borderRadius: '1.25rem',
            padding: '1.5rem',
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            flexDirection: 'column',
            minHeight: '450px',
            maxHeight: '700px'
          }}
        >
          {/* Output Toolbar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '1rem',
              paddingBottom: '0.75rem',
              borderBottom: '1px solid var(--border-light)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>Generated Result</span>
              {generatedResult && (
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    color: 'var(--success)',
                    backgroundColor: 'rgba(16, 185, 129, 0.12)',
                    padding: '0.1rem 0.45rem',
                    borderRadius: '1rem'
                  }}
                >
                  ● Gemini Flash Live
                </span>
              )}
            </div>

            {generatedResult && (
              <div style={{ display: 'flex', gap: '0.35rem' }}>
                <button className="action-icon-btn" onClick={handleCopy} title="Copy Markdown">
                  {copied ? <Check size={15} color="var(--success)" /> : <Copy size={15} />}
                </button>
                <button className="action-icon-btn" onClick={handleDownload} title="Download File">
                  <Download size={15} />
                </button>
                <button className="action-icon-btn" onClick={handleSendToChat} title="Send to Chat">
                  <MessageSquare size={15} color="var(--primary)" />
                </button>
              </div>
            )}
          </div>

          {/* Output Content Area */}
          <div style={{ flex: 1, overflowY: 'auto', paddingRight: '0.25rem' }}>
            {isGenerating ? (
              <div style={{ padding: '5rem 2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                <Sparkles size={34} color="var(--primary)" className="animate-spin" style={{ margin: '0 auto 1rem' }} />
                <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-main)', marginBottom: '0.25rem' }}>
                  ChatVJ is Synthesizing...
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>
                  Calibrating tone, structure, and drafting output.
                </div>
              </div>
            ) : generatedResult ? (
              <div>
                <MarkdownRenderer content={generatedResult} />
              </div>
            ) : (
              <div style={{ padding: '5rem 2rem', textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.875rem' }}>
                <FileEdit size={36} color="var(--text-dim)" style={{ margin: '0 auto 1rem', opacity: 0.4 }} />
                <div style={{ fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                  Ready to Write
                </div>
                <p style={{ fontSize: '0.8rem', maxWidth: '280px', margin: '0 auto' }}>
                  Select a preset on the left or customize the parameters, then click &ldquo;Generate&rdquo;.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
