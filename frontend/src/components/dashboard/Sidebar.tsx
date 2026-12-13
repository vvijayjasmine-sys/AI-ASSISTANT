import React from 'react';
import { useWorkspace, WorkspaceTab } from '../../context/WorkspaceContext';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';
import {
  Sparkles,
  Home,
  MessageSquare,
  MessagesSquare,
  CheckSquare,
  Calendar,
  FileText,
  Search,
  Wrench,
  Bot,
  Code,
  FileEdit,
  Gamepad2,
  Bookmark,
  Brain,
  Activity,
  Bell,
  HelpCircle,
  Settings,
  PlusCircle,
  Layers,
  LogOut
} from 'lucide-react';

export default function Sidebar() {
  const { activeTab, setActiveTab, openSettings, openProfile, openHelp, isMobileNavOpen, isSidebarCollapsed } = useWorkspace();
  const {
    startNewChat,
    selectedAgent,
    setSelectedAgent
  } = useChat();
  const { user, logout } = useAuth();


  const handleAgentClick = (agentKey: string) => {
    setSelectedAgent(agentKey);
    if (agentKey === 'game') {
      setActiveTab('game');
    } else if (agentKey === 'scheduler') {
      setActiveTab('calendar');
    } else if (agentKey === 'researcher') {
      setActiveTab('research');
    } else if (agentKey === 'summarizer') {
      setActiveTab('documents');
    } else if (agentKey === 'coding') {
      setActiveTab('coding');
    } else if (agentKey === 'writing') {
      setActiveTab('tools');
    } else {
      setActiveTab('chat');
    }
  };

  return (
    <aside className={`sidebar ${isMobileNavOpen ? 'mobile-open' : ''} ${isSidebarCollapsed ? 'collapsed' : ''}`}>

      {/* Brand Header */}
      <div className="sidebar-header">
        <div className="sidebar-brand" onClick={() => setActiveTab('dashboard')}>
          <div className="sidebar-logo">
            <img src="/chatvj-logo.png" alt="ChatVJ Logo" className="sidebar-logo-img" />
          </div>
          <div>
            <div className="sidebar-title">
              Chat<span>VJ</span>
            </div>
            <div className="sidebar-subtitle">Intelligent Productivity</div>

          </div>
        </div>
      </div>

      {/* Quick Action: New Chat */}
      <div
        className="nav-item"
        onClick={startNewChat}
        style={{
          background: 'linear-gradient(135deg, #7C3AED 0%, #6366F1 100%)',
          color: '#FFFFFF',
          fontFamily: 'var(--font-display)',
          fontWeight: 700,
          fontSize: '0.86rem',
          letterSpacing: '-0.01em',
          marginBottom: '0.65rem',
          justifyContent: 'center',
          gap: '0.5rem',
          padding: '0.6rem 0.85rem',
          borderRadius: '0.65rem',
          boxShadow: '0 3px 10px rgba(124, 58, 237, 0.28)'
        }}
      >
        <PlusCircle size={16} />
        <span>New Chat</span>
      </div>

      {/* PRIMARY */}
      <div className="sidebar-section-title">Primary</div>
      <nav>
        <div
          className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          <Home size={16} />
          <span>Home</span>
        </div>

        <div
          className={`nav-item ${activeTab === 'chat' ? 'active' : ''}`}
          onClick={() => setActiveTab('chat')}
        >
          <MessageSquare size={16} />
          <span>AI Chat</span>
        </div>

        <div
          className={`nav-item ${activeTab === 'conversations' ? 'active' : ''}`}
          onClick={() => setActiveTab('conversations')}
        >
          <MessagesSquare size={16} />
          <span>Conversations</span>
        </div>

        <div
          className={`nav-item ${activeTab === 'tasks' ? 'active' : ''}`}
          onClick={() => setActiveTab('tasks')}
        >
          <CheckSquare size={16} />
          <span>Tasks</span>
        </div>

        <div
          className={`nav-item ${activeTab === 'calendar' ? 'active' : ''}`}
          onClick={() => setActiveTab('calendar')}
        >
          <Calendar size={16} />
          <span>Calendar</span>
        </div>

        <div
          className={`nav-item ${activeTab === 'documents' ? 'active' : ''}`}
          onClick={() => setActiveTab('documents')}
        >
          <FileText size={16} />
          <span>Documents</span>
        </div>

        <div
          className={`nav-item ${activeTab === 'research' ? 'active' : ''}`}
          onClick={() => setActiveTab('research')}
        >
          <Search size={16} />
          <span>Research</span>
        </div>

        <div
          className={`nav-item ${activeTab === 'tools' ? 'active' : ''}`}
          onClick={() => setActiveTab('tools')}
        >
          <Wrench size={16} />
          <span>AI Tools</span>
        </div>
      </nav>

      {/* AI AGENTS */}
      <div className="sidebar-section-title">AI Agents</div>
      <nav>
        <div
          className={`nav-item ${selectedAgent === 'orchestrator' && activeTab === 'chat' ? 'active' : ''}`}
          onClick={() => handleAgentClick('orchestrator')}
        >
          <Bot size={16} color="var(--primary)" />
          <div className="nav-item-content">
            <div className="nav-item-title">
              <span>Orchestrator</span>
              <div className="status-dot"></div>
            </div>
            <div className="nav-item-desc">Auto-routes intent</div>
          </div>
        </div>

        <div
          className={`nav-item ${activeTab === 'calendar' || selectedAgent === 'scheduler' ? 'active' : ''}`}
          onClick={() => handleAgentClick('scheduler')}
        >
          <Calendar size={16} color="#7C3AED" />
          <div className="nav-item-content">
            <div className="nav-item-title">
              <span>Scheduler</span>
            </div>
            <div className="nav-item-desc">Calendar & Planning</div>
          </div>
        </div>

        <div
          className={`nav-item ${activeTab === 'research' || selectedAgent === 'researcher' ? 'active' : ''}`}
          onClick={() => handleAgentClick('researcher')}
        >
          <Search size={16} color="#06B6D4" />
          <div className="nav-item-content">
            <div className="nav-item-title">
              <span>Researcher</span>
              <div className="status-dot" style={{ backgroundColor: '#06B6D4' }}></div>
            </div>
            <div className="nav-item-desc">Knowledge & Sources</div>
          </div>
        </div>

        <div
          className={`nav-item ${activeTab === 'documents' || selectedAgent === 'summarizer' ? 'active' : ''}`}
          onClick={() => handleAgentClick('summarizer')}
        >
          <FileText size={16} color="#EC4899" />
          <div className="nav-item-content">
            <div className="nav-item-title">
              <span>Summarizer</span>
              <div className="status-dot" style={{ backgroundColor: '#EC4899' }}></div>
            </div>
            <div className="nav-item-desc">Doc Intelligence</div>
          </div>
        </div>

        <div
          className={`nav-item ${activeTab === 'coding' || selectedAgent === 'coding' ? 'active' : ''}`}
          onClick={() => handleAgentClick('coding')}
        >
          <Code size={16} color="#8B5CF6" />
          <div className="nav-item-content">
            <div className="nav-item-title">
              <span>Coding Agent</span>
              <div className="status-dot" style={{ backgroundColor: '#8B5CF6' }}></div>
            </div>
            <div className="nav-item-desc">Debug & Code Gen</div>
          </div>
        </div>

        <div
          className="nav-item"
          onClick={() => handleAgentClick('writing')}
        >
          <FileEdit size={16} color="#3B82F6" />
          <div className="nav-item-content">
            <div className="nav-item-title">
              <span>Writing Agent</span>
            </div>
            <div className="nav-item-desc">Executive Drafting</div>
          </div>
        </div>

        <div
          className={`nav-item ${activeTab === 'game' ? 'active' : ''}`}
          onClick={() => handleAgentClick('game')}
        >
          <Gamepad2 size={16} color="#10B981" />
          <div className="nav-item-content">
            <div className="nav-item-title">
              <span>Game Room</span>
            </div>
            <div className="nav-item-desc">Productivity Breaks</div>
          </div>
        </div>
      </nav>

      {/* WORKSPACE */}
      <div className="sidebar-section-title">Workspace</div>
      <nav>
        <div
          className={`nav-item ${activeTab === 'agents' ? 'active' : ''}`}
          onClick={() => setActiveTab('agents')}
        >
          <Layers size={16} />
          <span>Agents Hub</span>
        </div>

        <div
          className={`nav-item ${activeTab === 'memory' ? 'active' : ''}`}
          onClick={() => setActiveTab('memory')}
        >
          <Brain size={16} />
          <span>Memories</span>
        </div>

        <div
          className={`nav-item ${activeTab === 'activity' ? 'active' : ''}`}
          onClick={() => setActiveTab('activity')}
        >
          <Activity size={16} />
          <span>Activity Log</span>
        </div>
      </nav>

      {/* BOTTOM */}
      <div className="sidebar-section-title">Account</div>
      <nav>
        <div className="nav-item" onClick={openHelp}>
          <HelpCircle size={16} />
          <span>Help & Shortcuts</span>
        </div>

        <div className="nav-item" onClick={openSettings}>
          <Settings size={16} />
          <span>Settings</span>
        </div>
      </nav>

      {/* User Profile Card */}
      <div
        style={{
          marginTop: 'auto',
          paddingTop: '0.75rem',
          borderTop: '1px solid rgba(139, 92, 246, 0.2)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.45rem',
          width: '100%',
          boxSizing: 'border-box'
        }}
      >
        <div
          className="user-profile-btn"
          onClick={openProfile}
          title={user?.email || user?.name || 'User Profile'}
          style={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
            padding: '0.55rem 0.65rem'
          }}
        >
          <img
            src={user?.avatar || '/chatvj-avatar.png'}
            alt={user?.name || 'User'}
            className="user-avatar-img"
          />
          <div
            style={{
              flex: 1,
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              lineHeight: 1.3
            }}
          >
            <div
              style={{
                fontWeight: 700,
                fontSize: '0.825rem',
                color: '#FFFFFF',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                letterSpacing: '-0.01em'
              }}
            >
              {user?.name || 'Alex Mercer'}
            </div>
            <div
              style={{
                fontSize: '0.7rem',
                color: '#A78BFA',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                fontWeight: 500
              }}
            >
              {user?.email || 'Active'}
            </div>
          </div>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            logout();
          }}
          title="Sign Out"
          style={{
            flexShrink: 0,
            width: '36px',
            height: '36px',
            background: 'rgba(139, 92, 246, 0.1)',
            border: '1px solid rgba(139, 92, 246, 0.25)',
            borderRadius: '0.65rem',
            color: '#C4B5FD',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'var(--transition-fast)'
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.color = '#EF4444';
            (e.currentTarget as HTMLElement).style.borderColor = 'rgba(239, 68, 68, 0.5)';
            (e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(239, 68, 68, 0.15)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.color = '#C4B5FD';
            (e.currentTarget as HTMLElement).style.borderColor = 'rgba(139, 92, 246, 0.25)';
            (e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(139, 92, 246, 0.1)';
          }}
        >
          <LogOut size={15} />
        </button>
      </div>
    </aside>
  );
}

