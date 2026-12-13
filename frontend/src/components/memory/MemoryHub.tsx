import React, { useState, useEffect, useMemo } from 'react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useChat } from '../../context/ChatContext';
import { api } from '../../services/api';
import { firestoreService } from '../../services/firestoreService';
import {
  Brain,
  Plus,
  Trash2,
  Shield,
  Sparkles,
  Check,
  X,
  Search,
  Lock,
  Zap,
  Code,
  Calendar,
  Layers,
  HelpCircle,
  Copy,
  PenTool,
  CheckCircle2,
  RefreshCw,
  Terminal,
  ChevronRight,
  Sliders,
  MessageSquare,
  Tag
} from 'lucide-react';

interface MemoryItem {
  id: number | string;
  key?: string;
  category?: string;
  content: string;
  importance?: number;
  is_active?: boolean;
  created_at?: string;
}

const PRESET_TEMPLATES = [
  {
    category: 'Tech Stack',
    key: 'Frontend Preferences',
    content: 'Always write modern TypeScript with React functional components and clean CSS.'
  },
  {
    category: 'Tone & Formatting',
    key: 'Response Style',
    content: 'Deliver concise, structured bullet points with high-signal executive takeaways.'
  },
  {
    category: 'Scheduling',
    key: 'Meeting Constraints',
    content: 'Protect focus blocks before 11:00 AM; prefer afternoons for sprint syncs.'
  },
  {
    category: 'Work Style',
    key: 'Sprint Prioritization',
    content: 'Highlight highest-impact blocker tasks first before reviewing secondary backlog items.'
  }
];

export default function MemoryHub() {
  const { addToast, setActiveTab } = useWorkspace();
  const { sendMessage } = useChat();

  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isAdding, setIsAdding] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [formKey, setFormKey] = useState('Work Style');
  const [formContent, setFormContent] = useState('');
  const [copiedId, setCopiedId] = useState<number | string | null>(null);

  const loadMemories = async () => {
    setIsRefreshing(true);
    try {
      const res = await api.listMemories();
      if (Array.isArray(res)) {
        setMemories(res);
      }
    } catch (e) {
      console.error('Error loading memories:', e);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadMemories();
  }, []);

  const handleAddMemory = async (customCategory?: string, customKey?: string, customText?: string) => {
    const keyToUse = customKey || formKey;
    const contentToUse = customText || formContent;

    if (!contentToUse.trim()) return;

    try {
      const newMem = await api.createMemory(keyToUse, contentToUse.trim());
      if (newMem) {
        setMemories(prev => [newMem as MemoryItem, ...prev]);
        setFormContent('');
        setIsAdding(false);
        addToast({
          title: 'Memory Stored',
          message: 'ChatVJ will seamlessly incorporate this context in future interactions.',
          type: 'success'
        });
      }
    } catch {
      addToast({ title: 'Failed to save memory', type: 'error' });
    }
  };

  const handleDeleteMemory = async (id: number | string) => {
    try {
      await api.deleteMemory(id);
      setMemories(prev => prev.filter(m => m.id !== id));
      addToast({ title: 'Memory Removed', message: 'Context erased from assistant memory.', type: 'info' });
    } catch {
      addToast({ title: 'Could not delete memory', type: 'error' });
    }
  };

  const handleCopyMemory = (id: number | string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    addToast({ title: 'Memory Copied', message: 'Copied context to clipboard.', type: 'info' });
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleTestInChat = (memText: string) => {
    setActiveTab('chat');
    sendMessage(`Based on my stored memory: "${memText}", how would you plan my next sprint?`);
  };

  // Clean memory display text (removes accidental redundant brackets like "[Work Preference] ")
  const cleanDisplayContent = (text: string) => {
    return text.replace(/^\[.*?\]\s*/, '');
  };

  // Filtered Memories Pipeline
  const filteredMemories = useMemo(() => {
    return memories.filter(mem => {
      // Category filter
      if (filterCategory !== 'ALL') {
        const keyLower = (mem.key || '').toLowerCase();
        if (filterCategory === 'WORK' && !keyLower.includes('work') && !keyLower.includes('style') && !keyLower.includes('preference')) return false;
        if (filterCategory === 'TECH' && !keyLower.includes('tech') && !keyLower.includes('code') && !keyLower.includes('stack')) return false;
        if (filterCategory === 'SCHED' && !keyLower.includes('sched') && !keyLower.includes('time') && !keyLower.includes('calendar')) return false;
        if (filterCategory === 'TONE' && !keyLower.includes('tone') && !keyLower.includes('format') && !keyLower.includes('comms')) return false;
      }

      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesContent = mem.content.toLowerCase().includes(q);
        const matchesKey = (mem.key || '').toLowerCase().includes(q);
        if (!matchesContent && !matchesKey) return false;
      }

      return true;
    });
  }, [memories, filterCategory, searchQuery]);

  const getCategoryColor = (keyName: string) => {
    const k = (keyName || '').toLowerCase();
    if (k.includes('tech') || k.includes('code')) return { text: '#06B6D4', bg: 'rgba(6, 182, 212, 0.12)', border: 'rgba(6, 182, 212, 0.3)' };
    if (k.includes('sched') || k.includes('calendar')) return { text: '#3B82F6', bg: 'rgba(59, 130, 246, 0.12)', border: 'rgba(59, 130, 246, 0.3)' };
    if (k.includes('tone') || k.includes('format')) return { text: '#EC4899', bg: 'rgba(236, 72, 153, 0.12)', border: 'rgba(236, 72, 153, 0.3)' };
    if (k.includes('goal')) return { text: '#10B981', bg: 'rgba(16, 185, 129, 0.12)', border: 'rgba(16, 185, 129, 0.3)' };
    return { text: '#8B5CF6', bg: 'rgba(139, 92, 246, 0.12)', border: 'rgba(139, 92, 246, 0.3)' };
  };

  return (
    <div className="view-container" style={{ width: '100%', maxWidth: '100%', padding: '1.5rem', boxSizing: 'border-box' }}>
      {/* Top Banner Header (Full Width) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1.25rem',
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-light)',
          borderRadius: '1.25rem',
          padding: '1.25rem 1.75rem',
          marginBottom: '1.5rem',
          boxShadow: 'var(--shadow-sm)',
          width: '100%',
          boxSizing: 'border-box'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '0.75rem',
              backgroundColor: 'rgba(124, 58, 237, 0.12)',
              border: '1px solid rgba(124, 58, 237, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Brain size={22} color="var(--primary)" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text-main)' }}>
                Persistent Memory Hub
              </h2>
              <span
                style={{
                  fontSize: '0.675rem',
                  fontWeight: 700,
                  backgroundColor: 'rgba(16, 185, 129, 0.15)',
                  color: '#10B981',
                  padding: '0.15rem 0.5rem',
                  borderRadius: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem'
                }}
              >
                <Shield size={10} color="#10B981" />
                Zero-Leak Privacy
              </span>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Contextual preferences, tone rules, and technical directives injected directly into Gemini 1.5 system prompts.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <button
            type="button"
            onClick={loadMemories}
            disabled={isRefreshing}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.55rem 0.9rem',
              borderRadius: '0.65rem',
              backgroundColor: 'var(--bg-subtle)',
              border: '1px solid var(--border-light)',
              color: 'var(--text-main)',
              fontSize: '0.825rem',
              fontWeight: 600,
              cursor: isRefreshing ? 'not-allowed' : 'pointer'
            }}
          >
            <RefreshCw size={14} className={isRefreshing ? 'spin-anim' : ''} />
            <span>{isRefreshing ? 'Syncing...' : 'Refresh'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsAdding(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.55rem 1.1rem',
              borderRadius: '0.65rem',
              backgroundColor: 'var(--primary)',
              color: '#FFFFFF',
              border: 'none',
              fontSize: '0.825rem',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 4px 12px var(--primary-glow)'
            }}
          >
            <Plus size={16} />
            <span>Add Custom Memory</span>
          </button>
        </div>
      </div>

      {/* Full-Width Telemetry Strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1rem',
          marginBottom: '1.5rem',
          width: '100%',
          boxSizing: 'border-box'
        }}
      >
        <div
          style={{
            padding: '1.15rem 1.35rem',
            borderRadius: '1rem',
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-light)',
            boxShadow: 'var(--shadow-xs)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Active AI Memories</span>
            <Brain size={16} color="var(--primary)" />
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
            {memories.length}
          </div>
          <div style={{ fontSize: '0.725rem', color: 'var(--text-dim)', marginTop: '2px' }}>Injected into every prompt</div>
        </div>

        <div
          style={{
            padding: '1.15rem 1.35rem',
            borderRadius: '1rem',
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-light)',
            boxShadow: 'var(--shadow-xs)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Privacy & Encryption</span>
            <Lock size={16} color="#10B981" />
          </div>
          <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#10B981', letterSpacing: '-0.02em' }}>
            Local & Cloud
          </div>
          <div style={{ fontSize: '0.725rem', color: 'var(--text-dim)', marginTop: '2px' }}>Never used for public model training</div>
        </div>

        <div
          style={{
            padding: '1.15rem 1.35rem',
            borderRadius: '1rem',
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-light)',
            boxShadow: 'var(--shadow-xs)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Auto-Recall Status</span>
            <Zap size={16} color="#3B82F6" />
          </div>
          <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#3B82F6', letterSpacing: '-0.02em' }}>
            Realtime Sync
          </div>
          <div style={{ fontSize: '0.725rem', color: 'var(--text-dim)', marginTop: '2px' }}>Context memory dynamically refreshed</div>
        </div>

        <div
          style={{
            padding: '1.15rem 1.35rem',
            borderRadius: '1rem',
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-light)',
            boxShadow: 'var(--shadow-xs)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Target Architecture</span>
            <Sparkles size={16} color="#EC4899" />
          </div>
          <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#EC4899', letterSpacing: '-0.02em' }}>
            Gemini 1.5
          </div>
          <div style={{ fontSize: '0.725rem', color: 'var(--text-dim)', marginTop: '2px' }}>All 6 Specialized AI Agents</div>
        </div>
      </div>

      {/* Full-Width Search & Filter Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-light)',
          borderRadius: '1rem',
          padding: '0.75rem 1.25rem',
          marginBottom: '1.5rem',
          boxShadow: 'var(--shadow-xs)',
          width: '100%',
          boxSizing: 'border-box'
        }}
      >
        {/* Search Input */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            backgroundColor: 'var(--bg-subtle)',
            border: '1px solid var(--border-light)',
            borderRadius: '0.65rem',
            padding: '0.5rem 0.85rem',
            flex: '1',
            minWidth: '240px',
            maxWidth: '420px'
          }}
        >
          <Search size={15} color="var(--text-dim)" />
          <input
            type="text"
            placeholder="Search memory rules, preferences, or categories..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{
              background: 'none',
              border: 'none',
              outline: 'none',
              fontSize: '0.85rem',
              color: 'var(--text-main)',
              width: '100%'
            }}
          />
        </div>

        {/* Filter Pills */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
          {[
            { id: 'ALL', label: `All Memories (${memories.length})` },
            { id: 'WORK', label: 'Work Style' },
            { id: 'TECH', label: 'Tech Stack' },
            { id: 'SCHED', label: 'Scheduling' },
            { id: 'TONE', label: 'Tone & Formatting' }
          ].map(f => {
            const isSelected = filterCategory === f.id;
            return (
              <button
                key={f.id}
                onClick={() => setFilterCategory(f.id)}
                style={{
                  padding: '0.42rem 0.85rem',
                  borderRadius: '0.55rem',
                  fontSize: '0.785rem',
                  fontWeight: isSelected ? 700 : 500,
                  border: isSelected ? '1px solid var(--primary)' : '1px solid var(--border-light)',
                  backgroundColor: isSelected ? 'var(--primary)' : 'var(--bg-subtle)',
                  color: isSelected ? '#FFFFFF' : 'var(--text-muted)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Full-Width Split Layout */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) 360px',
          gap: '1.5rem',
          width: '100%',
          boxSizing: 'border-box',
          alignItems: 'start'
        }}
      >
        {/* Left Column: Full-Width Saved Memories Grid */}
        <div style={{ width: '100%', minWidth: 0 }}>
          {filteredMemories.length === 0 ? (
            <div
              style={{
                padding: '3.5rem 1.5rem',
                textAlign: 'center',
                backgroundColor: 'var(--bg-card)',
                borderRadius: '1.25rem',
                border: '1px solid var(--border-light)',
                boxShadow: 'var(--shadow-sm)',
                width: '100%',
                boxSizing: 'border-box'
              }}
            >
              <Brain size={36} color="var(--text-dim)" style={{ margin: '0 auto 0.75rem' }} />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.25rem' }}>No AI memories found</h3>
              <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                {searchQuery ? `No memories match "${searchQuery}"` : 'Add your work style, tech stack or tone preferences so ChatVJ personalizes all answers.'}
              </p>
              <button
                type="button"
                onClick={() => setIsAdding(true)}
                style={{
                  padding: '0.55rem 1.15rem',
                  borderRadius: '0.65rem',
                  backgroundColor: 'var(--primary)',
                  color: 'white',
                  border: 'none',
                  fontWeight: 700,
                  fontSize: '0.825rem',
                  cursor: 'pointer'
                }}
              >
                Create Your First Memory
              </button>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))',
                gap: '1rem',
                width: '100%',
                boxSizing: 'border-box'
              }}
            >
              {filteredMemories.map(mem => {
                const colorConfig = getCategoryColor(mem.key || 'General');
                const cleanText = cleanDisplayContent(mem.content);

                return (
                  <div
                    key={mem.id}
                    style={{
                      backgroundColor: 'var(--bg-card)',
                      border: '1px solid var(--border-light)',
                      borderRadius: '1.15rem',
                      padding: '1.25rem',
                      boxShadow: 'var(--shadow-sm)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      transition: 'all 0.15s ease',
                      position: 'relative'
                    }}
                    onMouseEnter={e => {
                      (e.currentTarget as HTMLElement).style.borderColor = 'var(--primary)';
                      (e.currentTarget as HTMLElement).style.boxShadow = '0 6px 16px rgba(124, 58, 237, 0.12)';
                    }}
                    onMouseLeave={e => {
                      (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-light)';
                      (e.currentTarget as HTMLElement).style.boxShadow = 'var(--shadow-sm)';
                    }}
                  >
                    <div>
                      {/* Card Header */}
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          marginBottom: '0.75rem'
                        }}
                      >
                        <span
                          style={{
                            fontSize: '0.725rem',
                            fontWeight: 700,
                            color: colorConfig.text,
                            backgroundColor: colorConfig.bg,
                            border: `1px solid ${colorConfig.border}`,
                            padding: '0.2rem 0.6rem',
                            borderRadius: '0.45rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.3rem'
                          }}
                        >
                          <Tag size={11} />
                          {mem.key || 'General Preference'}
                        </span>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <button
                            type="button"
                            onClick={() => handleCopyMemory(mem.id, cleanText)}
                            title="Copy context"
                            style={{
                              background: 'none',
                              border: 'none',
                              color: 'var(--text-dim)',
                              cursor: 'pointer',
                              padding: '0.25rem',
                              borderRadius: '0.35rem'
                            }}
                          >
                            {copiedId === mem.id ? <Check size={14} color="var(--success)" /> : <Copy size={14} />}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteMemory(mem.id)}
                            title="Remove memory"
                            style={{
                              background: 'none',
                              border: 'none',
                              color: 'var(--text-dim)',
                              cursor: 'pointer',
                              padding: '0.25rem',
                              borderRadius: '0.35rem'
                            }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      {/* Memory Content Text */}
                      <p
                        style={{
                          fontSize: '0.875rem',
                          color: 'var(--text-main)',
                          lineHeight: 1.55,
                          marginBottom: '1rem'
                        }}
                      >
                        {cleanText}
                      </p>
                    </div>

                    {/* Footer Status & Test Action */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingTop: '0.65rem',
                        borderTop: '1px solid var(--border-subtle)',
                        fontSize: '0.725rem'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#10B981', fontWeight: 600 }}>
                        <CheckCircle2 size={13} color="#10B981" />
                        <span>Active in System Context</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleTestInChat(cleanText)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--primary)',
                          fontWeight: 700,
                          fontSize: '0.725rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.2rem'
                        }}
                      >
                        <span>Test</span>
                        <ChevronRight size={12} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Memory Intelligence & System Injection Deck */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', width: '100%' }}>
          {/* Live System Prompt Injection Card */}
          <div
            style={{
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-light)',
              borderRadius: '1.15rem',
              padding: '1.25rem',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <Terminal size={17} color="var(--primary)" />
              <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-main)' }}>
                System Prompt Injection
              </h3>
            </div>

            <p style={{ fontSize: '0.775rem', color: 'var(--text-muted)', lineHeight: 1.45, marginBottom: '0.75rem' }}>
              Here is how your memories are passed to Gemini 1.5 to maintain your unique persona:
            </p>

            <div
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderRadius: '0.65rem',
                padding: '0.85rem',
                border: '1px solid var(--border-light)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.725rem',
                color: 'var(--text-main)',
                lineHeight: 1.45,
                maxHeight: '140px',
                overflowY: 'auto'
              }}
            >
              <div style={{ color: 'var(--primary)', fontWeight: 700, marginBottom: '0.35rem' }}>// [SYSTEM INSTRUCTION]</div>
              <div>User has {memories.length} active persistent preferences:</div>
              {memories.slice(0, 3).map((m, i) => (
                <div key={i} style={{ color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                  • {m.key}: "{cleanDisplayContent(m.content)}"
                </div>
              ))}
              {memories.length > 3 && <div style={{ color: 'var(--text-dim)' }}>... and {memories.length - 3} more</div>}
            </div>
          </div>

          {/* Quick Preset Templates Deck */}
          <div
            style={{
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-light)',
              borderRadius: '1.15rem',
              padding: '1.25rem',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
              <Sparkles size={17} color="#EC4899" />
              <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-main)' }}>
                Recommended Templates
              </h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {PRESET_TEMPLATES.map((tmpl, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '0.75rem',
                    borderRadius: '0.75rem',
                    border: '1px solid var(--border-light)',
                    backgroundColor: 'var(--bg-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.35rem'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)' }}>
                      {tmpl.key}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAddMemory(tmpl.category, tmpl.key, tmpl.content)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.2rem',
                        padding: '0.25rem 0.55rem',
                        borderRadius: '0.4rem',
                        backgroundColor: 'var(--bg-card)',
                        border: '1px solid var(--border-light)',
                        color: 'var(--text-main)',
                        fontSize: '0.675rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      <Plus size={11} />
                      Add
                    </button>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.35 }}>
                    "{tmpl.content}"
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Add Custom Memory Modal */}
      {isAdding && (
        <div className="modal-overlay" onClick={() => setIsAdding(false)} style={{ zIndex: 100 }}>
          <div
            className="modal-content"
            onClick={e => e.stopPropagation()}
            style={{
              maxWidth: '520px',
              width: '92vw',
              borderRadius: '1.25rem',
              padding: '1.75rem',
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-light)',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.35)'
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
                <Brain size={20} color="var(--primary)" />
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)' }}>
                  Add Personal AI Memory
                </h3>
              </div>
              <button
                onClick={() => setIsAdding(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-dim)' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.35rem' }}>
                  Memory Category
                </label>
                <select
                  value={formKey}
                  onChange={e => setFormKey(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem',
                    borderRadius: '0.65rem',
                    border: '1px solid var(--border-light)',
                    backgroundColor: 'var(--bg-subtle)',
                    color: 'var(--text-main)',
                    fontSize: '0.85rem',
                    outline: 'none'
                  }}
                >
                  <option value="Work Style">Work Style & Sprints</option>
                  <option value="Tech Stack">Tech Stack & Frameworks</option>
                  <option value="Scheduling">Scheduling & Meeting Rules</option>
                  <option value="Tone & Formatting">Tone & Response Formatting</option>
                  <option value="General Preference">General Preference</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.35rem' }}>
                  Context / Directive Content
                </label>
                <textarea
                  rows={4}
                  placeholder="e.g. Always write clean TypeScript schemas, prefer short bullet points, or schedule reviews on Friday afternoons..."
                  value={formContent}
                  onChange={e => setFormContent(e.target.value)}
                  autoFocus
                  style={{
                    width: '100%',
                    padding: '0.75rem 0.85rem',
                    borderRadius: '0.65rem',
                    border: '1px solid var(--border-light)',
                    backgroundColor: 'var(--bg-subtle)',
                    color: 'var(--text-main)',
                    fontSize: '0.85rem',
                    outline: 'none',
                    lineHeight: 1.5
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  style={{
                    padding: '0.55rem 1rem',
                    borderRadius: '0.65rem',
                    border: '1px solid var(--border-light)',
                    backgroundColor: 'transparent',
                    color: 'var(--text-main)',
                    fontSize: '0.825rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleAddMemory()}
                  disabled={!formContent.trim()}
                  style={{
                    padding: '0.55rem 1.25rem',
                    borderRadius: '0.65rem',
                    border: 'none',
                    backgroundColor: 'var(--primary)',
                    color: '#FFFFFF',
                    fontWeight: 700,
                    fontSize: '0.825rem',
                    cursor: !formContent.trim() ? 'not-allowed' : 'pointer',
                    boxShadow: '0 4px 12px var(--primary-glow)'
                  }}
                >
                  Save Memory
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
