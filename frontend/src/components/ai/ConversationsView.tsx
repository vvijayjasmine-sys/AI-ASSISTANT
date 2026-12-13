import React, { useState } from 'react';
import { useChat } from '../../context/ChatContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import {
  MessageSquare,
  Search,
  Plus,
  Trash2,
  Share2,
  Bookmark,
  Sparkles,
  Calendar,
  Clock,
  ChevronRight
} from 'lucide-react';

export default function ConversationsView() {
  const { conversations, currentConversationId, selectConversation, startNewChat, deleteConversation } = useChat();
  const { setActiveTab, addToast } = useWorkspace();
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = conversations.filter(c =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleOpenConversation = (id: number | string) => {
    selectConversation(id);
    setActiveTab('chat');
  };

  const handleDelete = async (e: React.MouseEvent, id: number | string) => {
    e.stopPropagation();
    await deleteConversation(id);
    addToast({ title: 'Conversation deleted', type: 'info' });
  };

  const handleShare = (e: React.MouseEvent, title: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(window.location.href);
    addToast({ title: 'Share link copied', message: `Link to "${title}" copied.`, type: 'success' });
  };

  return (
    <div className="view-container">
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-light)',
          borderRadius: '1.25rem',
          padding: '1rem 1.5rem',
          marginBottom: '1.5rem',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Conversation History</h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Access and manage your multi-agent conversation threads.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              backgroundColor: 'var(--bg-subtle)',
              borderRadius: '0.65rem',
              padding: '0.45rem 0.875rem',
              width: '260px'
            }}
          >
            <Search size={15} color="var(--text-dim)" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ border: 'none', outline: 'none', background: 'transparent', width: '100%', fontSize: '0.85rem', color: 'var(--text-main)' }}
            />
          </div>

          <button
            onClick={() => {
              startNewChat();
              setActiveTab('chat');
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.5rem 1rem',
              backgroundColor: 'var(--primary)',
              color: 'white',
              border: 'none',
              borderRadius: '0.75rem',
              fontWeight: 600,
              fontSize: '0.85rem',
              cursor: 'pointer',
              boxShadow: '0 4px 10px var(--primary-glow)'
            }}
          >
            <Plus size={16} />
            <span>New Chat</span>
          </button>
        </div>
      </div>

      {/* Conversations Grid */}
      {filtered.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '4rem 2rem',
            backgroundColor: 'var(--bg-card)',
            borderRadius: '1.25rem',
            border: '1px solid var(--border-light)'
          }}
        >
          <MessageSquare size={36} color="var(--text-dim)" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.35rem' }}>No conversations found</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Start a new conversation with ChatVJ.</p>

        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem' }}>
          {filtered.map(c => (
            <div
              key={c.id}
              onClick={() => handleOpenConversation(c.id)}
              style={{
                backgroundColor: currentConversationId === c.id ? 'var(--primary-light)' : 'var(--bg-card)',
                border: `1px solid ${currentConversationId === c.id ? 'var(--primary)' : 'var(--border-light)'}`,
                borderRadius: '1rem',
                padding: '1.15rem',
                cursor: 'pointer',
                boxShadow: 'var(--shadow-sm)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'all 0.15s ease'
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      color: 'var(--primary)',
                      backgroundColor: 'rgba(124, 58, 237, 0.1)',
                      padding: '0.15rem 0.45rem',
                      borderRadius: '0.35rem'
                    }}
                  >
                    {c.model || 'Gemini 1.5 Flash'}
                  </span>

                  <div style={{ display: 'flex', gap: '0.25rem' }}>
                    <button
                      onClick={e => handleShare(e, c.title)}
                      style={{ background: 'none', border: 'none', color: 'var(--text-dim)', cursor: 'pointer' }}
                      title="Share"
                    >
                      <Share2 size={14} />
                    </button>
                    <button
                      onClick={e => handleDelete(e, c.id)}
                      style={{ background: 'none', border: 'none', color: 'var(--text-dim)', cursor: 'pointer' }}
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div style={{ fontWeight: 700, fontSize: '0.925rem', color: 'var(--text-main)', marginBottom: '0.35rem' }}>
                  {c.title}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Active context thread with multi-agent tool execution.
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border-light)', fontSize: '0.725rem', color: 'var(--text-dim)' }}>
                <span>{c.updated_at ? new Date(c.updated_at).toLocaleDateString() : 'Recent'}</span>
                <span style={{ display: 'flex', alignItems: 'center', color: 'var(--primary)', fontWeight: 600 }}>
                  Open thread <ChevronRight size={13} />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
