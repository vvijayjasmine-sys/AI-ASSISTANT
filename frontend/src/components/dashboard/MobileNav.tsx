import React from 'react';
import { useWorkspace, WorkspaceTab } from '../../context/WorkspaceContext';
import { LayoutDashboard, MessageSquare, CheckSquare, Calendar, User } from 'lucide-react';

export default function MobileNav() {
  const { activeTab, setActiveTab, openProfile } = useWorkspace();

  return (
    <nav className="mobile-nav">
      <button
        className={`mobile-nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
        onClick={() => setActiveTab('dashboard')}
      >
        <LayoutDashboard size={20} />
        <span>Home</span>
      </button>

      <button
        className={`mobile-nav-btn ${activeTab === 'chat' ? 'active' : ''}`}
        onClick={() => setActiveTab('chat')}
      >
        <MessageSquare size={20} />
        <span>Chat</span>
      </button>

      <button
        className={`mobile-nav-btn ${activeTab === 'tasks' ? 'active' : ''}`}
        onClick={() => setActiveTab('tasks')}
      >
        <CheckSquare size={20} />
        <span>Tasks</span>
      </button>

      <button
        className={`mobile-nav-btn ${activeTab === 'calendar' ? 'active' : ''}`}
        onClick={() => setActiveTab('calendar')}
      >
        <Calendar size={20} />
        <span>Calendar</span>
      </button>

      <button className="mobile-nav-btn" onClick={openProfile}>
        <User size={20} />
        <span>Profile</span>
      </button>
    </nav>
  );
}
