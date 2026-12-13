import React from 'react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useTheme } from '../../context/ThemeContext';
import {
  Sun,
  Moon,
  Menu
} from 'lucide-react';

export default function TopBar() {
  const { activeTab, toggleMobileNav, isSidebarCollapsed, toggleSidebar } = useWorkspace();
  const { resolvedTheme, toggleTheme } = useTheme();

  const handleToggleMenu = () => {
    if (typeof window !== 'undefined' && window.innerWidth <= 768) {
      toggleMobileNav();
    } else {
      toggleSidebar();
    }
  };

  const getTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return { title: 'Workspace Overview', sub: 'Your daily productivity command center' };
      case 'chat':
        return { title: 'ChatVJ Assistant', sub: 'Autonomous multi-agent orchestration' };
      case 'conversations':
        return { title: 'Conversations & Threads', sub: 'Context-preserved AI memory threads' };
      case 'tasks':
        return { title: 'Actionable Tasks', sub: 'Sprint boards with AI task breakdown' };
      case 'calendar':
        return { title: 'Calendar & Meetings', sub: 'Intelligent scheduling & conflict detection' };
      case 'documents':
        return { title: 'Document Intelligence', sub: 'Upload PDFs & query with neural RAG' };
      case 'research':
        return { title: 'Research Studio', sub: 'Deep empirical synthesis & verified citations' };
      case 'tools':
        return { title: 'AI Tools Hub', sub: 'Specialized productivity generators & templates' };
      case 'agents':
        return { title: 'Autonomous Agents', sub: 'Specialized multi-agent fleet dispatch' };
      case 'memory':
        return { title: 'Persistent Memory Hub', sub: 'Contextual recall & user preferences' };
      case 'activity':
        return { title: 'Activity Timeline', sub: 'Comprehensive audit log of workspace events' };
      case 'game':
        return { title: 'Game Room', sub: '5 cognitive recharge games for productive breaks' };
      default:
        return { title: 'ChatVJ Workspace', sub: 'Intelligent Productivity Assistant' };
    }
  };

  const { title, sub } = getTitle();

  return (
    <header className="top-bar">
      <div className="top-bar-left">
        <button
          onClick={handleToggleMenu}
          className={`action-icon-btn menu-toggle-btn ${isSidebarCollapsed ? 'collapsed' : ''}`}
          title={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-label="Toggle navigation menu"
        >
          <Menu size={18} />
        </button>
        <div>
          <div className="top-bar-title">{title}</div>
          <div className="top-bar-subtitle">{sub}</div>
        </div>
      </div>

      <div className="top-bar-right">
        {/* Theme Switcher (Icon Only) */}
        <button
          className="action-icon-btn"
          onClick={toggleTheme}
          title={resolvedTheme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label="Toggle Theme"
        >
          {resolvedTheme === 'dark' ? <Sun size={17} color="#F59E0B" /> : <Moon size={17} />}
        </button>
      </div>
    </header>
  );
}
