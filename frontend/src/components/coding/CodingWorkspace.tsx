import React, { useState } from 'react';
import { useChat } from '../../context/ChatContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import { api } from '../../services/api';
import MarkdownRenderer from '../common/MarkdownRenderer';
import {
  Code,
  Bug,
  Database,
  CheckSquare,
  Sparkles,
  Zap,
  Copy,
  Download,
  MessageSquare,
  Play,
  RotateCcw,
  Check,
  Cpu,
  Layers,
  Terminal,
  ArrowRight,
  ShieldCheck,
  FileCode,
  Server,
  Share2,
  Plus
} from 'lucide-react';

interface CodePreset {
  title: string;
  category: string;
  language: string;
  taskType: string;
  prompt: string;
  codeSnippet?: string;
  errorTrace?: string;
}

const PRESETS: CodePreset[] = [
  {
    title: '🚀 Type-Safe Generic API Client (TypeScript)',
    category: 'Full-Stack',
    language: 'TypeScript',
    taskType: 'Code Synthesis & Architecture',
    prompt: 'Build a production-ready generic API client in TypeScript with automatic exponential backoff, request interceptors, and strict response typing.',
    codeSnippet: 'interface ApiResponse<T> {\n  data: T;\n  status: number;\n  message?: string;\n}'
  },
  {
    title: '🐍 Async Task Queue Worker (Python FastAPI)',
    category: 'Backend',
    language: 'Python',
    taskType: 'Code Synthesis & Architecture',
    prompt: 'Architect an asynchronous background task queue worker in Python using asyncio and FastAPI with worker pool concurrency and graceful shutdown.',
    codeSnippet: 'import asyncio\nfrom typing import Dict, Any\n\nclass TaskQueue:\n    def __init__(self, max_workers: int = 5):\n        self.queue = asyncio.Queue()'
  },
  {
    title: '🗄️ Analytical Window Query & Index Strategy (PostgreSQL)',
    category: 'Database',
    language: 'SQL',
    taskType: 'Query Optimization & Indexing',
    prompt: 'Write an optimized PostgreSQL analytical query calculating 30-day rolling average user task completions, percentiles, and suggested B-Tree / GIN indexes.',
    codeSnippet: 'CREATE TABLE task_events (\n  id BIGSERIAL PRIMARY KEY,\n  user_id INT NOT NULL,\n  status VARCHAR(20),\n  completed_at TIMESTAMPTZ\n);'
  },
  {
    title: '🐞 Debug Asyncio Event Loop Race Condition (Python)',
    category: 'Debugging',
    language: 'Python',
    taskType: 'Debug Stack Trace',
    prompt: 'Diagnose and resolve this event loop collision where concurrent async tasks mutate shared session state without mutex synchronization.',
    codeSnippet: 'async def fetch_user_data(user_id):\n    # Bug: mutating global cache without lock\n    global user_cache\n    user_cache[user_id] = await fetch_from_db(user_id)\n    return user_cache[user_id]',
    errorTrace: 'RuntimeError: Task <Task pending> got Future <Future pending> attached to a different loop\nKeyError: Concurrent modification during dictionary iteration'
  },
  {
    title: '🧪 Comprehensive Unit Test Suite (Jest / Vitest)',
    category: 'Testing',
    language: 'TypeScript',
    taskType: 'Unit Test Suite',
    prompt: 'Generate an exhaustive unit test suite using Vitest with mock implementations, error boundary checks, and edge cases for an authentication token manager.',
    codeSnippet: 'export class TokenManager {\n  private token: string | null = null;\n  setToken(t: string) { this.token = t; }\n  isExpired(): boolean { return !this.token; }\n}'
  },
  {
    title: '⚛️ Optimistic UI State Reducer (React / TSX)',
    category: 'Frontend',
    language: 'TypeScript',
    taskType: 'Code Synthesis & Architecture',
    prompt: 'Create a custom React hook `useOptimisticTask` supporting instant local state mutation with automatic rollback on network failure.',
    codeSnippet: 'export function useOptimisticTask(initialTasks: Task[]) {\n  // Implementation\n}'
  }
];

const LANGUAGES = [
  'TypeScript',
  'Python',
  'SQL (PostgreSQL)',
  'React / TSX',
  'JavaScript (Node.js)',
  'Go',
  'Rust',
  'Java',
  'C++',
  'Shell / Bash'
];

const TASK_MODES = [
  { id: 'Code Synthesis & Architecture', label: '🚀 Code Synthesis', icon: <Code size={15} /> },
  { id: 'Debug Stack Trace', label: '🐞 Bug & Trace Diagnostics', icon: <Bug size={15} /> },
  { id: 'Query Optimization & Indexing', label: '🗄️ SQL & DB Architecture', icon: <Database size={15} /> },
  { id: 'Unit Test Suite', label: '🧪 Unit Test Suite', icon: <CheckSquare size={15} /> },
  { id: 'Performance Optimization', label: '⚡ Performance & Refactoring', icon: <Zap size={15} /> }
];

export default function CodingWorkspace() {
  const { sendMessage } = useChat();
  const { setActiveTab, addToast } = useWorkspace();

  const [selectedLanguage, setSelectedLanguage] = useState('TypeScript');
  const [selectedTaskType, setSelectedTaskType] = useState('Code Synthesis & Architecture');
  const [prompt, setPrompt] = useState(PRESETS[0].prompt);
  const [codeSnippet, setCodeSnippet] = useState(PRESETS[0].codeSnippet || '');
  const [errorTrace, setErrorTrace] = useState('');
  const [showErrorInput, setShowErrorInput] = useState(false);

  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedResult, setGeneratedResult] = useState<string | null>(null);
  const [meta, setMeta] = useState<any | null>(null);
  const [copied, setCopied] = useState(false);

  const handleApplyPreset = (preset: CodePreset) => {
    setSelectedLanguage(preset.language);
    setSelectedTaskType(preset.taskType);
    setPrompt(preset.prompt);
    setCodeSnippet(preset.codeSnippet || '');
    setErrorTrace(preset.errorTrace || '');
    if (preset.errorTrace) {
      setShowErrorInput(true);
    }
    setGeneratedResult(null);
    addToast({
      title: 'Preset Loaded',
      message: `${preset.title} ready for execution.`,
      type: 'info'
    });
  };

  const handleExecute = async () => {
    if (!prompt.trim() && !codeSnippet.trim()) return;

    setIsGenerating(true);
    setGeneratedResult(null);
    setMeta(null);

    const startTime = Date.now();
    try {
      const res = await api.executeAgent(
        'coding',
        prompt,
        {
          language: selectedLanguage,
          task_type: selectedTaskType,
          code: codeSnippet,
          error_trace: errorTrace
        },
        'gemini-flash-latest'
      );

      const latencyMs = Date.now() - startTime;
      const text = res?.result || res?.content;
      if (text) {
        setGeneratedResult(text);
        setMeta({
          latency: `${latencyMs}ms`,
          model: res?.model || 'Gemini Flash Live',
          language: selectedLanguage,
          taskType: selectedTaskType
        });
        addToast({
          title: 'Code Synthesized',
          message: 'Senior Developer Agent generated solution.',
          type: 'success'
        });
      }
    } catch {
      addToast({
        title: 'Execution Error',
        message: 'Could not complete coding task.',
        type: 'error'
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    if (!generatedResult) return;
    navigator.clipboard.writeText(generatedResult);
    setCopied(true);
    addToast({ title: 'Code copied to clipboard', type: 'info' });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!generatedResult) return;
    let ext = 'ts';
    const langLower = selectedLanguage.toLowerCase();
    if (langLower.includes('python')) ext = 'py';
    else if (langLower.includes('sql')) ext = 'sql';
    else if (langLower.includes('tsx') || langLower.includes('react')) ext = 'tsx';
    else if (langLower.includes('rust')) ext = 'rs';
    else if (langLower.includes('go')) ext = 'go';
    else if (langLower.includes('java')) ext = 'java';
    else if (langLower.includes('c++')) ext = 'cpp';
    else if (langLower.includes('sh') || langLower.includes('bash')) ext = 'sh';
    else ext = 'md';

    const blob = new Blob([generatedResult], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chatvj_code_${Date.now()}.${ext}`;
    a.click();
    addToast({ title: 'File downloaded', type: 'success' });
  };

  const handleSendToChat = () => {
    if (!generatedResult) return;
    sendMessage(`Here is the solution from Senior Developer Agent (${selectedLanguage}):\n\n${generatedResult}`);
    setActiveTab('chat');
  };

  const handleCreateTask = async () => {
    if (!generatedResult) return;
    try {
      await api.createTask({
        title: `Implement ${prompt.slice(0, 45)}...`,
        description: `Generated by Senior Developer Agent in ${selectedLanguage}.\n\n` + generatedResult.slice(0, 300) + '...',
        priority: 'high',
        category: 'Engineering',
        subtasks: [
          { id: 1, title: `Integrate ${selectedLanguage} module into codebase`, completed: false },
          { id: 2, title: 'Execute automated unit test suite', completed: false },
          { id: 3, title: 'Review edge cases and performance metrics', completed: false }
        ]
      });
      addToast({
        title: 'Task Created',
        message: 'Added to your Task Board with subtasks.',
        type: 'success'
      });
    } catch {
      addToast({ title: 'Could not create task', type: 'error' });
    }
  };

  return (
    <div className="view-container">
      {/* Top Banner with Developer Telemetry */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15), rgba(99, 102, 241, 0.1), var(--bg-card))',
          border: '1px solid var(--border-light)',
          borderRadius: '1.5rem',
          padding: '1.75rem 2rem',
          marginBottom: '1.5rem',
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1.25rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '1.1rem',
              backgroundColor: 'rgba(139, 92, 246, 0.15)',
              border: '1px solid rgba(139, 92, 246, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 20px rgba(139, 92, 246, 0.25)'
            }}
          >
            <Code size={28} color="#8B5CF6" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, margin: 0 }}>Senior Developer Agent</h2>
              <span
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  backgroundColor: 'rgba(16, 185, 129, 0.15)',
                  color: 'var(--success)',
                  padding: '0.15rem 0.55rem',
                  borderRadius: '1rem'
                }}
              >
                ● Gemini Flash Live
              </span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: 0, maxWidth: '640px' }}>
              Autonomous full-stack code synthesis, architecture design, stack trace diagnostics, SQL indexing, and unit test generation.
            </p>
          </div>
        </div>

        {/* Developer Stats Pills */}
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
            <Cpu size={16} color="#8B5CF6" />
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', fontWeight: 600 }}>Architecture Engine</div>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)' }}>Production Grade</div>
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
            <ShieldCheck size={16} color="#10B981" />
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', fontWeight: 600 }}>Type-Safety</div>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#10B981' }}>Strict Verification</div>
            </div>
          </div>
        </div>
      </div>

      {/* Task Mode Pills */}
      <div style={{ display: 'flex', gap: '0.45rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {TASK_MODES.map(mode => (
          <button
            key={mode.id}
            onClick={() => setSelectedTaskType(mode.id)}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '0.85rem',
              fontSize: '0.825rem',
              fontWeight: 700,
              border: '1px solid var(--border-light)',
              backgroundColor: selectedTaskType === mode.id ? '#8B5CF6' : 'var(--bg-card)',
              color: selectedTaskType === mode.id ? 'white' : 'var(--text-muted)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              boxShadow: selectedTaskType === mode.id ? '0 4px 14px rgba(139, 92, 246, 0.3)' : 'var(--shadow-xs)',
              transition: 'all 0.15s ease'
            }}
          >
            {mode.icon}
            <span>{mode.label}</span>
          </button>
        ))}
      </div>

      {/* Main Two-Column Workbench Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.5rem' }}>
        {/* Left Column: Form & Presets */}
        <div>
          {/* Quick Presets */}
          <div
            style={{
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-light)',
              borderRadius: '1.25rem',
              padding: '1.25rem',
              marginBottom: '1.25rem',
              boxShadow: 'var(--shadow-xs)'
            }}
          >
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', marginBottom: '0.65rem' }}>
              Real-World Engineering Presets (Click to Load)
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  onClick={() => handleApplyPreset(preset)}
                  style={{
                    textAlign: 'left',
                    padding: '0.55rem 0.85rem',
                    borderRadius: '0.65rem',
                    backgroundColor: prompt === preset.prompt ? 'rgba(139, 92, 246, 0.12)' : 'var(--bg-subtle)',
                    border: `1px solid ${prompt === preset.prompt ? '#8B5CF6' : 'var(--border-light)'}`,
                    color: 'var(--text-main)',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <span style={{ lineHeight: 1.4 }}>{preset.title}</span>
                  <ArrowRight size={13} color="var(--text-dim)" />
                </button>
              ))}
            </div>
          </div>

          {/* Configuration Form */}
          <div
            style={{
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-light)',
              borderRadius: '1.25rem',
              padding: '1.5rem',
              boxShadow: 'var(--shadow-sm)',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem'
            }}
          >
            {/* Language and Mode Selectors */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.775rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                  Target Language
                </label>
                <select
                  value={selectedLanguage}
                  onChange={e => setSelectedLanguage(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.6rem 0.75rem',
                    borderRadius: '0.65rem',
                    border: '1px solid var(--border-light)',
                    backgroundColor: 'var(--bg-subtle)',
                    color: 'var(--text-main)',
                    fontSize: '0.825rem',
                    fontWeight: 600
                  }}
                >
                  {LANGUAGES.map(lang => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.775rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                  Task Scope
                </label>
                <select
                  value={selectedTaskType}
                  onChange={e => setSelectedTaskType(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.6rem 0.75rem',
                    borderRadius: '0.65rem',
                    border: '1px solid var(--border-light)',
                    backgroundColor: 'var(--bg-subtle)',
                    color: 'var(--text-main)',
                    fontSize: '0.825rem',
                    fontWeight: 600
                  }}
                >
                  {TASK_MODES.map(m => (
                    <option key={m.id} value={m.id}>
                      {m.id}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Instruction Prompt */}
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                Architecture / Coding Objective
              </label>
              <textarea
                rows={3}
                placeholder="Describe the function, architecture, or bug you want to solve..."
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: '0.75rem',
                  border: '1px solid var(--border-light)',
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--text-main)',
                  fontSize: '0.85rem',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {/* Existing Code Snippet Input */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 700 }}>
                  Existing Code / Schema (Optional)
                </label>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>{codeSnippet.split('\n').length} lines</span>
              </div>
              <textarea
                rows={4}
                placeholder="// Paste existing code, interface, or database schema here..."
                value={codeSnippet}
                onChange={e => setCodeSnippet(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: '0.75rem',
                  border: '1px solid var(--border-light)',
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--text-main)',
                  fontSize: '0.825rem',
                  fontFamily: 'monospace',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {/* Toggle Error Trace input */}
            <div>
              <button
                type="button"
                onClick={() => setShowErrorInput(!showErrorInput)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#8B5CF6',
                  fontSize: '0.775rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem'
                }}
              >
                <span>{showErrorInput ? '− Hide Error Trace' : '+ Attach Stack Trace / Compiler Error'}</span>
              </button>

              {showErrorInput && (
                <div style={{ marginTop: '0.5rem' }}>
                  <textarea
                    rows={3}
                    placeholder="Paste traceback or console exception..."
                    value={errorTrace}
                    onChange={e => setErrorTrace(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.65rem 0.75rem',
                      borderRadius: '0.65rem',
                      border: '1px solid rgba(239, 68, 68, 0.4)',
                      backgroundColor: 'rgba(239, 68, 68, 0.05)',
                      color: 'var(--text-main)',
                      fontSize: '0.8rem',
                      fontFamily: 'monospace',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
              )}
            </div>

            {/* Execute Button */}
            <button
              onClick={handleExecute}
              disabled={isGenerating || (!prompt.trim() && !codeSnippet.trim())}
              style={{
                width: '100%',
                padding: '0.85rem 1.5rem',
                backgroundColor: '#8B5CF6',
                color: 'white',
                border: 'none',
                borderRadius: '0.85rem',
                fontWeight: 700,
                fontSize: '0.95rem',
                cursor: isGenerating || (!prompt.trim() && !codeSnippet.trim()) ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                marginTop: '0.25rem',
                boxShadow: '0 4px 15px rgba(139, 92, 246, 0.35)'
              }}
            >
              {isGenerating ? (
                <>
                  <Sparkles size={17} className="animate-spin" />
                  <span>Synthesizing Code with Gemini AI...</span>
                </>
              ) : (
                <>
                  <Play size={16} fill="white" />
                  <span>Generate Code Solution</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Code Output Canvas */}
        <div
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-light)',
            borderRadius: '1.25rem',
            padding: '1.5rem',
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            flexDirection: 'column',
            minHeight: '520px',
            maxHeight: '780px'
          }}
        >
          {/* Header Action Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingBottom: '0.85rem',
              borderBottom: '1px solid var(--border-light)',
              marginBottom: '1rem',
              flexWrap: 'wrap',
              gap: '0.5rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Terminal size={17} color="#8B5CF6" />
              <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>Code Output & Strategy</span>
              {meta && (
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    backgroundColor: 'rgba(139, 92, 246, 0.15)',
                    color: '#8B5CF6',
                    padding: '0.15rem 0.5rem',
                    borderRadius: '1rem'
                  }}
                >
                  {meta.language}
                </span>
              )}
            </div>

            {generatedResult && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <button className="action-icon-btn" onClick={handleCopy} title="Copy Code to Clipboard">
                  {copied ? <Check size={15} color="var(--success)" /> : <Copy size={15} />}
                </button>
                <button className="action-icon-btn" onClick={handleDownload} title="Download Source File">
                  <Download size={15} />
                </button>
                <button className="action-icon-btn" onClick={handleSendToChat} title="Send to AI Chat">
                  <MessageSquare size={15} color="#8B5CF6" />
                </button>
                <button
                  onClick={handleCreateTask}
                  style={{
                    padding: '0.35rem 0.75rem',
                    borderRadius: '0.6rem',
                    backgroundColor: 'var(--bg-subtle)',
                    border: '1px solid var(--border-light)',
                    color: 'var(--text-main)',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem'
                  }}
                  title="Add to Tasks Board"
                >
                  <Plus size={13} />
                  <span>Add as Task</span>
                </button>
              </div>
            )}
          </div>

          {/* Generated Code Area */}
          <div style={{ flex: 1, overflowY: 'auto', paddingRight: '0.25rem' }}>
            {isGenerating ? (
              <div style={{ padding: '6rem 2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                <div className="welcome-icon-glow" style={{ margin: '0 auto 1.25rem', background: 'linear-gradient(135deg, #8B5CF6, #6366F1)' }}>
                  <Code size={32} />
                </div>
                <h4 style={{ fontSize: '1.15rem', fontWeight: 800, margin: '0 0 0.35rem', color: 'var(--text-main)' }}>
                  Senior Developer Agent is Architecting...
                </h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)', maxWidth: '340px', margin: '0 auto' }}>
                  Structuring typed interfaces, evaluating algorithmic complexity, and writing tests.
                </p>
              </div>
            ) : generatedResult ? (
              <div>
                <MarkdownRenderer content={generatedResult} />
              </div>
            ) : (
              <div style={{ padding: '6rem 2rem', textAlign: 'center', color: 'var(--text-dim)' }}>
                <Code size={40} color="var(--text-dim)" style={{ margin: '0 auto 1rem', opacity: 0.4 }} />
                <div style={{ fontWeight: 700, color: 'var(--text-muted)', fontSize: '1rem', marginBottom: '0.35rem' }}>
                  Developer Studio Ready
                </div>
                <p style={{ fontSize: '0.85rem', maxWidth: '320px', margin: '0 auto' }}>
                  Pick an engineering preset or configure your language on the left, then click &ldquo;Generate Code Solution&rdquo;.
                </p>
              </div>
            )}
          </div>

          {/* Execution Telemetry Footer */}
          {meta && (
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
              <span>Model: <strong style={{ color: '#8B5CF6' }}>{meta.model}</strong></span>
              <span>Execution Time: <strong>{meta.latency}</strong></span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
