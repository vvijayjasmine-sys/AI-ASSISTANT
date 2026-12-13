import React, { useState, useEffect } from 'react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import {
  Sparkles,
  Search,
  FileText,
  Calendar,
  CheckSquare,
  Wrench,
  Clock,
  ArrowRight,
  TrendingUp,
  Check,
  Send,
  Code,
  FileEdit,
  ChevronRight,
  Zap,
  Activity,
  Layers,
  Plus
} from 'lucide-react';

export default function ProductivityDashboard() {
  const { setActiveTab, addToast } = useWorkspace();
  const { sendMessage, selectConversation, conversations } = useChat();
  const { user } = useAuth();

  const [inputVal, setInputVal] = useState('');
  const [tasks, setTasks] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [docs, setDocs] = useState<any[]>([]);
  const [completedEventIds, setCompletedEventIds] = useState<number[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [taskList, eventList, docList] = await Promise.all([
          api.listTasks(),
          api.listEvents(),
          api.listDocuments()
        ]);
        if (Array.isArray(taskList)) setTasks(taskList);
        if (Array.isArray(eventList)) setEvents(eventList);
        if (Array.isArray(docList)) setDocs(docList);
      } catch (e) {
        console.error('Error fetching dashboard telemetry:', e);
      }
    };
    fetchData();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const handleHeroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;
    sendMessage(inputVal);
    setActiveTab('chat');
  };

  const handleQuickAction = (actionText: string, targetTab: any) => {
    if (targetTab === 'chat') {
      sendMessage(actionText);
    }
    setActiveTab(targetTab);
  };

  const toggleEventCompleted = (id: number) => {
    setCompletedEventIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
    addToast({ title: 'Schedule updated', type: 'info' });
  };

  const formatEventTime = (isoString?: string) => {
    if (!isoString) return 'All Day';
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '10:00 AM';
    }
  };

  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const pendingTasks = tasks.length - completedTasks;
  const productivityScore = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 100;

  const nextEvent = events.length > 0 ? events[0] : null;

  return (
    <div className="dashboard-scroll-wrapper">
      <div className="dashboard-content-container">
        
        {/* 1. HERO AI COMMAND CARD */}
        <div className="hero-command-card">
          {/* Ambient Glow */}
          <div className="hero-glow-aura" />

          <div className="hero-header-row">
            <div>
              <div className="greeting-badge">
                <Sparkles size={13} />
                <span>{getGreeting()}, {user?.name || 'Explorer'}</span>
              </div>
              <h1 className="hero-title">
                How can ChatVJ help you today?
              </h1>
              <p className="hero-subtitle">
                Autonomous multi-agent workspace for deep thinking, scheduling, research, and instant execution.
              </p>
            </div>

            <div className="streak-pill">
              <div className="status-dot"></div>
              <span>ChatVJ Core • Ready</span>
            </div>
          </div>

          {/* AI Search & Prompt Input Bar */}
          <form onSubmit={handleHeroSubmit} className="hero-prompt-form">
            <div className="hero-input-bar">
              <Sparkles size={18} color="var(--primary)" style={{ flexShrink: 0 }} />
              <input
                type="text"
                placeholder="Ask ChatVJ anything (e.g. 'Schedule team sync tomorrow at 3 PM' or '/research AI quantum computing')..."
                value={inputVal}
                onChange={e => setInputVal(e.target.value)}
                className="hero-text-input"
              />
              <button
                type="submit"
                disabled={!inputVal.trim()}
                title="Execute Prompt"
                className="hero-submit-btn"
              >
                <span>Ask</span>
                <Send size={13} />
              </button>
            </div>
          </form>
        </div>

        {/* 2. QUICK ACTIONS (8 Balanced Grid Items) */}
        <div className="quick-actions-grid">
          {[
            { icon: <Sparkles size={16} color="var(--primary)" />, title: 'Ask AI', tab: 'chat', prompt: 'Hello ChatVJ, what should we focus on today?' },
            { icon: <Clock size={16} color="#3B82F6" />, title: 'Plan My Day', tab: 'chat', prompt: '/plan Plan my day with prioritized focus blocks' },
            { icon: <Search size={16} color="#06B6D4" />, title: 'Research Studio', tab: 'research', prompt: '' },
            { icon: <FileText size={16} color="#EC4899" />, title: 'Summarize Doc', tab: 'documents', prompt: '' },
            { icon: <CheckSquare size={16} color="var(--success)" />, title: 'Create Task', tab: 'tasks', prompt: '' },
            { icon: <Calendar size={16} color="#7C3AED" />, title: 'Schedule Event', tab: 'calendar', prompt: '' },
            { icon: <FileEdit size={16} color="#8B5CF6" />, title: 'AI Writer', tab: 'tools', prompt: '' },
            { icon: <Code size={16} color="#F59E0B" />, title: 'Code Helper', tab: 'tools', prompt: '' }
          ].map((act, idx) => (
            <div
              key={idx}
              onClick={() => handleQuickAction(act.prompt, act.tab)}
              className="quick-action-card"
            >
              <div className="quick-action-icon-box">
                {act.icon}
              </div>
              <span className="quick-action-label">{act.title}</span>
            </div>
          ))}
        </div>

        {/* 3. PRODUCTIVITY OVERVIEW METRICS (5 Balanced KPI Cards) */}
        <div className="metrics-grid">
          <div onClick={() => setActiveTab('tasks')} className="metric-kpi-card">
            <div className="metric-header">
              <span className="metric-title">Today&apos;s Tasks</span>
              <CheckSquare size={16} color="var(--success)" />
            </div>
            <div className="metric-value">
              {completedTasks}/{tasks.length}
            </div>
            <div className="metric-footer">
              {pendingTasks > 0 ? `${pendingTasks} remaining tasks` : 'All tasks completed'}
            </div>
          </div>

          <div onClick={() => setActiveTab('calendar')} className="metric-kpi-card">
            <div className="metric-header">
              <span className="metric-title">Upcoming Events</span>
              <Calendar size={16} color="var(--primary)" />
            </div>
            <div className="metric-value">
              {events.length}
            </div>
            <div className="metric-footer">
              {nextEvent ? `Next: ${nextEvent.title}` : 'No upcoming events'}
            </div>
          </div>

          <div onClick={() => setActiveTab('conversations')} className="metric-kpi-card">
            <div className="metric-header">
              <span className="metric-title">Conversations</span>
              <Sparkles size={16} color="#06B6D4" />
            </div>
            <div className="metric-value">
              {conversations.length}
            </div>
            <div className="metric-footer">
              {conversations.length > 0 ? 'Active AI context threads' : 'No active threads'}
            </div>
          </div>

          <div onClick={() => setActiveTab('documents')} className="metric-kpi-card">
            <div className="metric-header">
              <span className="metric-title">Documents</span>
              <FileText size={16} color="#EC4899" />
            </div>
            <div className="metric-value">
              {docs.length}
            </div>
            <div className="metric-footer">
              {docs.length > 0 ? 'RAG Knowledge Indexed' : 'No documents uploaded'}
            </div>
          </div>

          <div className="metric-kpi-card">
            <div className="metric-header">
              <span className="metric-title">Productivity</span>
              <TrendingUp size={16} color="var(--primary)" />
            </div>
            <div className="metric-value text-primary-val">
              {productivityScore}%
            </div>
            <div className="metric-footer">
              {tasks.length > 0 ? 'Optimal sprint momentum' : 'Ready to start'}
            </div>
          </div>
        </div>

        {/* 4. TWO-COLUMN WORKSPACE: TODAY'S PLAN & RECENT ACTIVITY */}
        <div className="dashboard-two-col">
          
          {/* Left Column: Today's Plan Timeline */}
          <div className="workspace-card">
            <div className="workspace-card-header">
              <div className="card-header-left">
                <Clock size={16} color="var(--primary)" />
                <span className="card-title">Today&apos;s Schedule & Plan</span>
              </div>
              <button
                onClick={() => {
                  sendMessage('/plan Optimize my daily schedule based on current workload');
                  setActiveTab('chat');
                }}
                className="ai-optimize-btn"
              >
                <Sparkles size={12} /> AI Optimize
              </button>
            </div>

            <div className="timeline-items-list">
              {events.length === 0 ? (
                <div
                  style={{
                    padding: '2rem 1rem',
                    textAlign: 'center',
                    color: 'var(--text-muted)',
                    fontSize: '0.85rem',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.65rem'
                  }}
                >
                  <Calendar size={28} color="var(--text-dim)" />
                  <div>No events scheduled for today.</div>
                  <button
                    onClick={() => setActiveTab('calendar')}
                    style={{
                      padding: '0.4rem 0.85rem',
                      borderRadius: '0.5rem',
                      border: '1px solid var(--border-light)',
                      backgroundColor: 'var(--bg-card)',
                      color: 'var(--primary)',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    + Schedule Event
                  </button>
                </div>
              ) : (
                events.slice(0, 5).map(event => {
                  const isChecked = completedEventIds.includes(event.id);
                  return (
                    <div
                      key={event.id}
                      onClick={() => toggleEventCompleted(event.id)}
                      className={`timeline-row-item ${isChecked ? 'completed' : ''}`}
                    >
                      <div className={`timeline-checkbox ${isChecked ? 'checked' : ''}`}>
                        {isChecked && <Check size={12} color="white" />}
                      </div>

                      <div className="timeline-time">
                        {formatEventTime(event.start_time)}
                      </div>

                      <div className="timeline-text">
                        {event.title}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Column: Recent Workspace Activity */}
          <div className="workspace-card">
            <div className="workspace-card-header">
              <div className="card-header-left">
                <Activity size={16} color="var(--primary)" />
                <span className="card-title">Recent Workspace Activity</span>
              </div>
              <button
                onClick={() => setActiveTab('conversations')}
                className="view-all-link-btn"
              >
                View all <ChevronRight size={13} />
              </button>
            </div>

            <div className="activity-items-list">
              {conversations.length === 0 && docs.length === 0 ? (
                <div
                  style={{
                    padding: '2rem 1rem',
                    textAlign: 'center',
                    color: 'var(--text-muted)',
                    fontSize: '0.85rem',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.65rem'
                  }}
                >
                  <Activity size={28} color="var(--text-dim)" />
                  <div>No recent workspace activity yet.</div>
                  <button
                    onClick={() => setActiveTab('chat')}
                    style={{
                      padding: '0.4rem 0.85rem',
                      borderRadius: '0.5rem',
                      border: '1px solid var(--border-light)',
                      backgroundColor: 'var(--bg-card)',
                      color: 'var(--primary)',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    Start a New Chat
                  </button>
                </div>
              ) : (
                <>
                  {conversations.slice(0, 3).map(c => {
                    const cleanedTitle = (c.title || '').replace(/PerAssist|Panda AI/g, 'ChatVJ');
                    return (
                      <div
                        key={`conv-${c.id}`}
                        onClick={() => {
                          selectConversation(c.id);
                          setActiveTab('chat');
                        }}
                        className="activity-row-item"
                      >
                        <div className="activity-row-main">
                          <Sparkles size={14} color="var(--primary)" style={{ flexShrink: 0 }} />
                          <span className="activity-row-title">
                            {cleanedTitle}
                          </span>
                        </div>
                        <span className="badge-tag">Chat</span>
                      </div>
                    );
                  })}

                  {docs.slice(0, 2).map(d => {
                    const cleanedDocName = (d.filename || '').replace(/PerAssist|PandaAI/g, 'ChatVJ');
                    return (
                      <div
                        key={`doc-${d.id}`}
                        onClick={() => setActiveTab('documents')}
                        className="activity-row-item"
                      >
                        <div className="activity-row-main">
                          <FileText size={14} color="#EC4899" style={{ flexShrink: 0 }} />
                          <span className="activity-row-title">
                            {cleanedDocName}
                          </span>
                        </div>
                        <span className="badge-tag">Doc</span>
                      </div>
                    );
                  })}
                </>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
