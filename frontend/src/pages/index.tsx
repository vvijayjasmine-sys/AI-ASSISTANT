import React from 'react';
import Head from 'next/head';
import { useWorkspace } from '../context/WorkspaceContext';
import { useAuth } from '../context/AuthContext';
import AuthView from '../components/auth/AuthView';
import Sidebar from '../components/dashboard/Sidebar';
import TopBar from '../components/dashboard/TopBar';
import MobileNav from '../components/dashboard/MobileNav';
import ProductivityDashboard from '../components/dashboard/ProductivityDashboard';
import ChatArea from '../components/ai/ChatArea';
import ConversationsView from '../components/ai/ConversationsView';
import TasksWorkspace from '../components/tasks/TasksWorkspace';
import CalendarWorkspace from '../components/calendar/CalendarWorkspace';
import DocumentsWorkspace from '../components/documents/DocumentsWorkspace';
import ResearcherWorkspace from '../components/research/ResearcherWorkspace';
import AIToolsHub from '../components/tools/AIToolsHub';
import AgentsWorkspace from '../components/agents/AgentsWorkspace';
import CodingWorkspace from '../components/coding/CodingWorkspace';
import MemoryHub from '../components/memory/MemoryHub';
import ActivityTimeline from '../components/activity/ActivityTimeline';
import GameRoom from '../components/game/GameRoom';
import { Sparkles } from 'lucide-react';

export default function Home() {
  const { activeTab } = useWorkspace();
  const { user, isLoading } = useAuth();

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <ProductivityDashboard />;
      case 'chat':
        return <ChatArea />;
      case 'conversations':
        return <ConversationsView />;
      case 'tasks':
        return <TasksWorkspace />;
      case 'calendar':
        return <CalendarWorkspace />;
      case 'documents':
        return <DocumentsWorkspace />;
      case 'research':
        return <ResearcherWorkspace />;
      case 'tools':
        return <AIToolsHub />;
      case 'agents':
        return <AgentsWorkspace />;
      case 'coding':
        return <CodingWorkspace />;
      case 'memory':
        return <MemoryHub />;
      case 'activity':
        return <ActivityTimeline />;
      case 'game':
        return <GameRoom />;
      default:
        return <ProductivityDashboard />;
    }
  };

  return (
    <>
      <Head>
        <title>ChatVJ — Intelligent Productivity Assistant</title>
        <meta
          name="description"
          content="ChatVJ is a premium enterprise AI productivity platform combining autonomous multi-agent orchestration, intelligent calendar scheduling, document intelligence, task management, and cognitive break games."
        />

        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      {isLoading ? (
        <div
          style={{
            height: '100vh',
            width: '100vw',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'var(--bg-main)',
            gap: '1.25rem'
          }}
        >
          <div
            style={{
              width: '68px',
              height: '68px',
              borderRadius: '1.25rem',
              overflow: 'hidden',
              border: '2px solid rgba(6, 182, 212, 0.45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 10px 30px rgba(6, 182, 212, 0.35)',
              animation: 'pulse 1.8s infinite ease-in-out',
              background: '#090D16'
            }}
          >
            <img
              src="/chatvj-logo.png"
              alt="ChatVJ"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
          <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-main)' }}>
            Loading Workspace...
          </div>
        </div>
      ) : !user ? (
        <AuthView />
      ) : (
        <div className="app-container">
          <Sidebar />
          <main className="main-content">
            <TopBar />
            {renderActiveView()}
            <MobileNav />
          </main>
        </div>
      )}
    </>
  );
}

