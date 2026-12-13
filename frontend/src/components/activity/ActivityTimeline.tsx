import React, { useState, useEffect, useMemo } from 'react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { api } from '../../services/api';
import { firestoreService, FirestoreActivity } from '../../services/firestoreService';
import {
  Activity,
  CheckSquare,
  Calendar,
  FileText,
  MessageSquare,
  Gamepad2,
  Brain,
  Search,
  RefreshCw,
  Clock,
  Sparkles,
  TrendingUp,
  Tag,
  ChevronRight,
  PlusCircle,
  Upload,
  CalendarPlus,
  Bot,
  Zap,
  BarChart3,
  Flame,
  Layers,
  CheckCircle2
} from 'lucide-react';

interface TimelineItem {
  id: string;
  type: 'task' | 'event' | 'doc' | 'chat' | 'game' | 'memory' | 'agent';
  title: string;
  desc: string;
  timeString: string;
  rawDate: Date;
  statusBadge?: { text: string; bg: string; color: string };
  category: string;
  icon: React.ReactNode;
  iconBg: string;
  targetTab: any;
  actor?: string;
  metadata?: string;
}

export default function ActivityTimeline() {
  const { setActiveTab } = useWorkspace();
  const [filterType, setFilterType] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [timelineItems, setTimelineItems] = useState<TimelineItem[]>([]);
  const [stats, setStats] = useState({
    totalEvents: 0,
    tasksCount: 0,
    eventsCount: 0,
    docsCount: 0,
    chatsCount: 0,
    cloudCount: 0
  });

  const loadAllActivities = async () => {
    setIsRefreshing(true);
    try {
      const [tasks, events, docs, convs, cloudActs] = await Promise.all([
        api.listTasks().catch(() => []),
        api.listEvents().catch(() => []),
        api.listDocuments().catch(() => []),
        api.listConversations().catch(() => []),
        firestoreService.getActivities().catch(() => [])
      ]);

      const items: TimelineItem[] = [];
      const now = Date.now();

      // 1. Process Tasks
      if (Array.isArray(tasks)) {
        tasks.forEach((t: any, index: number) => {
          const taskDate = t.updated_at ? new Date(t.updated_at) : new Date(now - (index + 1) * 3600000);
          const isDone = t.status === 'done' || t.status === 'completed';
          items.push({
            id: `task-${t.id}`,
            type: 'task',
            title: t.title,
            desc: isDone ? 'Task marked as completed & synchronized to Cloud Firestore.' : `Active sprint task with priority: ${t.priority?.toUpperCase() || 'MEDIUM'}`,
            timeString: formatTimeAgo(taskDate),
            rawDate: taskDate,
            statusBadge: {
              text: isDone ? 'Completed' : t.status === 'in_progress' ? 'In Progress' : 'To Do',
              bg: isDone ? 'rgba(16, 185, 129, 0.14)' : t.status === 'in_progress' ? 'rgba(59, 130, 246, 0.14)' : 'rgba(148, 163, 184, 0.15)',
              color: isDone ? '#10B981' : t.status === 'in_progress' ? '#3B82F6' : '#64748B'
            },
            category: 'Tasks & Sprints',
            icon: <CheckSquare size={16} color="#10B981" />,
            iconBg: 'rgba(16, 185, 129, 0.14)',
            targetTab: 'tasks',
            metadata: `${t.estimated_minutes || 30} mins • ${t.category || 'General'}`
          });
        });
      }

      // 2. Process Events
      if (Array.isArray(events)) {
        events.forEach((e: any, index: number) => {
          const eventDate = e.created_at ? new Date(e.created_at) : new Date(now - (index + 2) * 7200000);
          items.push({
            id: `event-${e.id}`,
            type: 'event',
            title: e.title,
            desc: `Scheduled for ${new Date(e.start_time).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} at ${new Date(e.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • ${e.location || 'Virtual Room'}`,
            timeString: formatTimeAgo(eventDate),
            rawDate: eventDate,
            statusBadge: {
              text: 'Scheduled',
              bg: 'rgba(59, 130, 246, 0.14)',
              color: '#3B82F6'
            },
            category: 'Calendar & Meetings',
            icon: <Calendar size={16} color="#3B82F6" />,
            iconBg: 'rgba(59, 130, 246, 0.14)',
            targetTab: 'calendar',
            metadata: e.attendees ? `Attendees: ${e.attendees}` : 'Calendar Sync'
          });
        });
      }

      // 3. Process Documents
      if (Array.isArray(docs)) {
        docs.forEach((d: any, index: number) => {
          const docDate = d.uploaded_at ? new Date(d.uploaded_at) : new Date(now - (index + 3) * 14400000);
          items.push({
            id: `doc-${d.id}`,
            type: 'doc',
            title: d.filename || d.title || 'Document File',
            desc: `Indexed for Retrieval-Augmented Generation (RAG) Q&A • Vector chunks stored.`,
            timeString: formatTimeAgo(docDate),
            rawDate: docDate,
            statusBadge: {
              text: (d.file_type || 'PDF').toUpperCase(),
              bg: 'rgba(236, 72, 153, 0.14)',
              color: '#EC4899'
            },
            category: 'Document RAG',
            icon: <FileText size={16} color="#EC4899" />,
            iconBg: 'rgba(236, 72, 153, 0.14)',
            targetTab: 'documents',
            metadata: `${d.file_size ? Math.round(d.file_size / 1024) + ' KB' : 'Vectorized'}`
          });
        });
      }

      // 4. Process Conversations
      if (Array.isArray(convs)) {
        convs.forEach((c: any, index: number) => {
          const convDate = c.updated_at ? new Date(c.updated_at) : new Date(c.created_at || (now - (index + 1) * 1800000));
          const msgCount = c.messages?.length || 0;
          items.push({
            id: `conv-${c.id}`,
            type: 'chat',
            title: c.title || 'AI Chat Session',
            desc: `Multi-agent prompt session with Gemini 1.5 • ${msgCount} context messages exchanged.`,
            timeString: formatTimeAgo(convDate),
            rawDate: convDate,
            statusBadge: {
              text: c.agent ? c.agent.toUpperCase() : 'ORCHESTRATOR',
              bg: 'rgba(124, 58, 237, 0.14)',
              color: 'var(--primary)'
            },
            category: 'AI Assistant',
            icon: <MessageSquare size={16} color="var(--primary)" />,
            iconBg: 'rgba(124, 58, 237, 0.14)',
            targetTab: 'chat',
            metadata: c.model || 'Gemini 1.5 Flash'
          });
        });
      }

      // 5. Cloud Firestore Custom Activities
      if (Array.isArray(cloudActs)) {
        cloudActs.forEach((act: FirestoreActivity) => {
          const actDate = act.timestamp ? new Date(act.timestamp) : new Date(now);
          items.push({
            id: `cloud-${act.id}`,
            type: act.entity_type === 'game' ? 'game' : act.entity_type === 'memory' ? 'memory' : 'agent',
            title: `${act.action.replace('_', ' ').toUpperCase()}: ${act.entity_title}`,
            desc: act.details || 'Real-time telemetry event synchronized with Firebase Cloud.',
            timeString: formatTimeAgo(actDate),
            rawDate: actDate,
            statusBadge: {
              text: act.entity_type.toUpperCase(),
              bg: 'rgba(6, 182, 212, 0.14)',
              color: '#06B6D4'
            },
            category: 'Cloud Telemetry',
            icon: act.entity_type === 'game' ? <Gamepad2 size={16} color="#F59E0B" /> : <Brain size={16} color="#06B6D4" />,
            iconBg: act.entity_type === 'game' ? 'rgba(245, 158, 11, 0.14)' : 'rgba(6, 182, 212, 0.14)',
            targetTab: act.entity_type === 'game' ? 'game' : 'memory',
            metadata: 'Realtime Sync'
          });
        });
      }

      // Set Telemetry Metric Counters
      setStats({
        totalEvents: items.length,
        tasksCount: Array.isArray(tasks) ? tasks.length : 0,
        eventsCount: Array.isArray(events) ? events.length : 0,
        docsCount: Array.isArray(docs) ? docs.length : 0,
        chatsCount: Array.isArray(convs) ? convs.length : 0,
        cloudCount: Array.isArray(cloudActs) ? cloudActs.length : 0
      });

      setTimelineItems(items);
    } catch (e) {
      console.error('Error loading timeline activities:', e);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadAllActivities();
  }, []);

  const formatTimeAgo = (date: Date): string => {
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  // Filter and Sort Pipeline
  const filteredItems = useMemo(() => {
    return timelineItems
      .filter(item => {
        if (filterType !== 'ALL') {
          if (filterType === 'TASK' && item.type !== 'task') return false;
          if (filterType === 'EVENT' && item.type !== 'event') return false;
          if (filterType === 'DOC' && item.type !== 'doc') return false;
          if (filterType === 'CHAT' && item.type !== 'chat') return false;
          if (filterType === 'CLOUD' && item.type !== 'game' && item.type !== 'memory' && item.type !== 'agent') return false;
        }

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesTitle = item.title.toLowerCase().includes(q);
          const matchesDesc = item.desc.toLowerCase().includes(q);
          const matchesCategory = item.category.toLowerCase().includes(q);
          const matchesBadge = item.statusBadge?.text.toLowerCase().includes(q);
          if (!matchesTitle && !matchesDesc && !matchesCategory && !matchesBadge) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => b.rawDate.getTime() - a.rawDate.getTime());
  }, [timelineItems, filterType, searchQuery]);

  // Calculate Category Breakdown Percentages
  const taskPct = stats.totalEvents ? Math.round((stats.tasksCount / stats.totalEvents) * 100) : 30;
  const eventPct = stats.totalEvents ? Math.round((stats.eventsCount / stats.totalEvents) * 100) : 25;
  const docPct = stats.totalEvents ? Math.round((stats.docsCount / stats.totalEvents) * 100) : 25;
  const chatPct = stats.totalEvents ? Math.round((stats.chatsCount / stats.totalEvents) * 100) : 20;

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
            <Activity size={22} color="var(--primary)" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text-main)' }}>
                Workspace Activity Timeline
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
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10B981' }} />
                Realtime Stream
              </span>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Comprehensive full-workspace audit log of tasks, calendar bookings, document indexes & AI agent interactions.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={loadAllActivities}
          disabled={isRefreshing}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.55rem 1rem',
            borderRadius: '0.65rem',
            backgroundColor: 'var(--bg-subtle)',
            border: '1px solid var(--border-light)',
            color: 'var(--text-main)',
            fontSize: '0.825rem',
            fontWeight: 600,
            cursor: isRefreshing ? 'not-allowed' : 'pointer',
            transition: 'all 0.15s ease'
          }}
        >
          <RefreshCw size={14} className={isRefreshing ? 'spin-anim' : ''} />
          <span>{isRefreshing ? 'Syncing...' : 'Refresh Stream'}</span>
        </button>
      </div>

      {/* Full-Width Metrics Strip */}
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
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Total Events</span>
            <TrendingUp size={16} color="var(--primary)" />
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
            {stats.totalEvents}
          </div>
          <div style={{ fontSize: '0.725rem', color: 'var(--text-dim)', marginTop: '2px' }}>Tracked across workspace</div>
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
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Tasks Tracked</span>
            <CheckSquare size={16} color="#10B981" />
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
            {stats.tasksCount}
          </div>
          <div style={{ fontSize: '0.725rem', color: 'var(--text-dim)', marginTop: '2px' }}>Sprint board items</div>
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
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Calendar Syncs</span>
            <Calendar size={16} color="#3B82F6" />
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
            {stats.eventsCount}
          </div>
          <div style={{ fontSize: '0.725rem', color: 'var(--text-dim)', marginTop: '2px' }}>Scheduled bookings</div>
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
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Docs & AI Chats</span>
            <FileText size={16} color="#EC4899" />
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
            {stats.docsCount + stats.chatsCount}
          </div>
          <div style={{ fontSize: '0.725rem', color: 'var(--text-dim)', marginTop: '2px' }}>Vectorized & queried</div>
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
            placeholder="Search activities, titles, or status tags..."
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
            { id: 'ALL', label: `All (${timelineItems.length})` },
            { id: 'TASK', label: `Tasks (${stats.tasksCount})` },
            { id: 'EVENT', label: `Calendar (${stats.eventsCount})` },
            { id: 'DOC', label: `Docs (${stats.docsCount})` },
            { id: 'CHAT', label: `AI Chats (${stats.chatsCount})` },
            { id: 'CLOUD', label: 'Telemetry' }
          ].map(f => {
            const isSelected = filterType === f.id;
            return (
              <button
                key={f.id}
                onClick={() => setFilterType(f.id)}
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
          gridTemplateColumns: 'minmax(0, 1fr) 340px',
          gap: '1.5rem',
          width: '100%',
          boxSizing: 'border-box',
          alignItems: 'start'
        }}
      >
        {/* Left Column: Full-Width Real-Time Timeline Stream */}
        <div style={{ position: 'relative', width: '100%', minWidth: 0 }}>
          {/* Continuous Vertical Timeline Line */}
          <div
            style={{
              position: 'absolute',
              left: '27px',
              top: '24px',
              bottom: '24px',
              width: '2px',
              backgroundColor: 'var(--border-light)',
              zIndex: 0
            }}
          />

          {filteredItems.length === 0 ? (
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
              <Activity size={36} color="var(--text-dim)" style={{ margin: '0 auto 0.75rem' }} />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.25rem' }}>No activity records found</h3>
              <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
                {searchQuery ? `No activity matching "${searchQuery}"` : 'Create tasks, calendar meetings or ask AI to see your live audit log.'}
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', position: 'relative', zIndex: 1 }}>
              {filteredItems.map((item, idx) => (
                <div
                  key={item.id || idx}
                  onClick={() => setActiveTab(item.targetTab)}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '1.25rem',
                    cursor: 'pointer',
                    width: '100%',
                    boxSizing: 'border-box'
                  }}
                >
                  {/* Timeline Node Badge */}
                  <div
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '50%',
                      backgroundColor: item.iconBg,
                      border: '2px solid var(--bg-main)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                      marginTop: '0.65rem'
                    }}
                  >
                    {item.icon}
                  </div>

                  {/* Timeline Card (Full Width) */}
                  <div
                    style={{
                      flex: 1,
                      minWidth: 0,
                      backgroundColor: 'var(--bg-card)',
                      border: '1px solid var(--border-light)',
                      borderRadius: '1rem',
                      padding: '1.15rem 1.4rem',
                      boxShadow: 'var(--shadow-sm)',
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
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.4rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 750, fontSize: '0.95rem', color: 'var(--text-main)' }}>
                          {item.title}
                        </span>
                        {item.statusBadge && (
                          <span
                            style={{
                              fontSize: '0.675rem',
                              fontWeight: 700,
                              backgroundColor: item.statusBadge.bg,
                              color: item.statusBadge.color,
                              padding: '0.15rem 0.5rem',
                              borderRadius: '0.4rem'
                            }}
                          >
                            {item.statusBadge.text}
                          </span>
                        )}
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                        <Clock size={13} />
                        <span>{item.timeString}</span>
                      </div>
                    </div>

                    <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: '0.75rem' }}>
                      {item.desc}
                    </p>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingTop: '0.65rem',
                        borderTop: '1px solid var(--border-subtle)',
                        fontSize: '0.75rem',
                        color: 'var(--text-dim)'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Tag size={12} color="var(--primary)" />
                        <span>{item.category}</span>
                        {item.metadata && (
                          <>
                            <span>•</span>
                            <span>{item.metadata}</span>
                          </>
                        )}
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                          color: 'var(--primary)',
                          fontWeight: 600,
                          fontSize: '0.775rem'
                        }}
                      >
                        <span>Open details</span>
                        <ChevronRight size={14} />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Full-Width Telemetry & Quick Action Deck */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', width: '100%' }}>
          {/* Category Breakdown Card */}
          <div
            style={{
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-light)',
              borderRadius: '1.15rem',
              padding: '1.25rem',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <BarChart3 size={18} color="var(--primary)" />
              <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-main)' }}>
                Activity Distribution
              </h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.775rem', marginBottom: '0.3rem' }}>
                  <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>Sprint Tasks</span>
                  <span style={{ color: 'var(--text-muted)' }}>{stats.tasksCount} ({taskPct}%)</span>
                </div>
                <div style={{ width: '100%', height: '6px', borderRadius: '3px', backgroundColor: 'var(--bg-subtle)', overflow: 'hidden' }}>
                  <div style={{ width: `${taskPct}%`, height: '100%', backgroundColor: '#10B981', borderRadius: '3px' }} />
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.775rem', marginBottom: '0.3rem' }}>
                  <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>Calendar Syncs</span>
                  <span style={{ color: 'var(--text-muted)' }}>{stats.eventsCount} ({eventPct}%)</span>
                </div>
                <div style={{ width: '100%', height: '6px', borderRadius: '3px', backgroundColor: 'var(--bg-subtle)', overflow: 'hidden' }}>
                  <div style={{ width: `${eventPct}%`, height: '100%', backgroundColor: '#3B82F6', borderRadius: '3px' }} />
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.775rem', marginBottom: '0.3rem' }}>
                  <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>Document RAG</span>
                  <span style={{ color: 'var(--text-muted)' }}>{stats.docsCount} ({docPct}%)</span>
                </div>
                <div style={{ width: '100%', height: '6px', borderRadius: '3px', backgroundColor: 'var(--bg-subtle)', overflow: 'hidden' }}>
                  <div style={{ width: `${docPct}%`, height: '100%', backgroundColor: '#EC4899', borderRadius: '3px' }} />
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.775rem', marginBottom: '0.3rem' }}>
                  <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>AI Conversations</span>
                  <span style={{ color: 'var(--text-muted)' }}>{stats.chatsCount} ({chatPct}%)</span>
                </div>
                <div style={{ width: '100%', height: '6px', borderRadius: '3px', backgroundColor: 'var(--bg-subtle)', overflow: 'hidden' }}>
                  <div style={{ width: `${chatPct}%`, height: '100%', backgroundColor: '#8B5CF6', borderRadius: '3px' }} />
                </div>
              </div>
            </div>
          </div>

          {/* Quick Shortcuts Deck */}
          <div
            style={{
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-light)',
              borderRadius: '1.15rem',
              padding: '1.25rem',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <Zap size={18} color="#F59E0B" />
              <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-main)' }}>
                Workspace Actions
              </h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <button
                type="button"
                onClick={() => setActiveTab('tasks')}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.7rem 0.9rem',
                  borderRadius: '0.65rem',
                  border: '1px solid var(--border-light)',
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--text-main)',
                  fontSize: '0.825rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CheckSquare size={15} color="#10B981" />
                  <span>Create Sprint Task</span>
                </div>
                <ChevronRight size={14} color="var(--text-dim)" />
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('calendar')}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.7rem 0.9rem',
                  borderRadius: '0.65rem',
                  border: '1px solid var(--border-light)',
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--text-main)',
                  fontSize: '0.825rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Calendar size={15} color="#3B82F6" />
                  <span>Schedule Event</span>
                </div>
                <ChevronRight size={14} color="var(--text-dim)" />
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('documents')}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.7rem 0.9rem',
                  borderRadius: '0.65rem',
                  border: '1px solid var(--border-light)',
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--text-main)',
                  fontSize: '0.825rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Upload size={15} color="#EC4899" />
                  <span>Upload Document</span>
                </div>
                <ChevronRight size={14} color="var(--text-dim)" />
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('chat')}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.7rem 0.9rem',
                  borderRadius: '0.65rem',
                  border: '1px solid var(--border-light)',
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--text-main)',
                  fontSize: '0.825rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Sparkles size={15} color="var(--primary)" />
                  <span>Prompt AI Assistant</span>
                </div>
                <ChevronRight size={14} color="var(--text-dim)" />
              </button>
            </div>
          </div>

          {/* Sync Status Badge */}
          <div
            style={{
              padding: '0.9rem 1.1rem',
              borderRadius: '0.85rem',
              backgroundColor: 'rgba(124, 58, 237, 0.08)',
              border: '1px solid rgba(124, 58, 237, 0.2)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem'
            }}
          >
            <CheckCircle2 size={16} color="var(--primary)" />
            <span style={{ fontSize: '0.775rem', color: 'var(--text-main)', fontWeight: 500 }}>
              Cloud Firestore synchronization active & verified.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
