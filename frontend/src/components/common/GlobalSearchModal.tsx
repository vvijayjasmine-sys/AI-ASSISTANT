import React, { useState, useEffect } from 'react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useChat } from '../../context/ChatContext';
import { api } from '../../services/api';
import { Search, MessageSquare, FileText, CheckSquare, Calendar, X, ArrowRight } from 'lucide-react';

export default function GlobalSearchModal() {
  const { isSearchOpen, closeSearch, setActiveTab } = useWorkspace();
  const { selectConversation } = useChat();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{
    conversations: any[];
    documents: any[];
    tasks: any[];
    events: any[];
  }>({
    conversations: [],
    documents: [],
    tasks: [],
    events: []
  });
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (!query.trim() || query.length < 2) {
      setResults({ conversations: [], documents: [], tasks: [], events: [] });
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await api.globalSearch(query);
        setResults(res);
      } finally {
        setIsSearching(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  if (!isSearchOpen) return null;

  const handleSelectConv = (id: number) => {
    selectConversation(id);
    setActiveTab('chat');
    closeSearch();
  };

  const handleNavigate = (tab: any) => {
    setActiveTab(tab);
    closeSearch();
  };

  const hasResults =
    results.conversations.length > 0 ||
    results.documents.length > 0 ||
    results.tasks.length > 0 ||
    results.events.length > 0;

  return (
    <div className="modal-overlay" onClick={closeSearch}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '640px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-light)' }}>
          <Search size={20} color="var(--primary)" />
          <input
            type="text"
            placeholder="Search conversations, documents, tasks, calendar..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            autoFocus
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              fontSize: '1.05rem',
              color: 'var(--text-main)',
              background: 'transparent'
            }}
          />
          <button onClick={closeSearch} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-dim)' }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ marginTop: '1rem', maxHeight: '380px', overflowY: 'auto' }}>
          {isSearching && (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Searching workspace...
            </div>
          )}

          {!isSearching && query.length >= 2 && !hasResults && (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              No results found for &ldquo;{query}&rdquo;.
            </div>
          )}

          {/* Conversations */}
          {results.conversations.length > 0 && (
            <div style={{ marginBottom: '1.25rem' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                Conversations
              </div>
              {results.conversations.map(c => (
                <div
                  key={c.id}
                  onClick={() => handleSelectConv(c.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.65rem 0.75rem',
                    borderRadius: '0.5rem',
                    cursor: 'pointer',
                    backgroundColor: 'var(--bg-subtle)',
                    marginBottom: '0.35rem'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <MessageSquare size={16} color="var(--primary)" />
                    <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{c.title}</span>
                  </div>
                  <ArrowRight size={14} color="var(--text-dim)" />
                </div>
              ))}
            </div>
          )}

          {/* Tasks */}
          {results.tasks.length > 0 && (
            <div style={{ marginBottom: '1.25rem' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                Tasks
              </div>
              {results.tasks.map(t => (
                <div
                  key={t.id}
                  onClick={() => handleNavigate('tasks')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.65rem 0.75rem',
                    borderRadius: '0.5rem',
                    cursor: 'pointer',
                    backgroundColor: 'var(--bg-subtle)',
                    marginBottom: '0.35rem'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <CheckSquare size={16} color="var(--success)" />
                    <div>
                      <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{t.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{t.subtitle}</div>
                    </div>
                  </div>
                  <ArrowRight size={14} color="var(--text-dim)" />
                </div>
              ))}
            </div>
          )}

          {/* Documents */}
          {results.documents.length > 0 && (
            <div style={{ marginBottom: '1.25rem' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                Documents
              </div>
              {results.documents.map(d => (
                <div
                  key={d.id}
                  onClick={() => handleNavigate('documents')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.65rem 0.75rem',
                    borderRadius: '0.5rem',
                    cursor: 'pointer',
                    backgroundColor: 'var(--bg-subtle)',
                    marginBottom: '0.35rem'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <FileText size={16} color="var(--secondary)" />
                    <div>
                      <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{d.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{d.subtitle}</div>
                    </div>
                  </div>
                  <ArrowRight size={14} color="var(--text-dim)" />
                </div>
              ))}
            </div>
          )}

          {/* Events */}
          {results.events.length > 0 && (
            <div style={{ marginBottom: '1.25rem' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                Calendar Events
              </div>
              {results.events.map(e => (
                <div
                  key={e.id}
                  onClick={() => handleNavigate('calendar')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.65rem 0.75rem',
                    borderRadius: '0.5rem',
                    cursor: 'pointer',
                    backgroundColor: 'var(--bg-subtle)',
                    marginBottom: '0.35rem'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <Calendar size={16} color="#7C4DFF" />
                    <div>
                      <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{e.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{e.subtitle}</div>
                    </div>
                  </div>
                  <ArrowRight size={14} color="var(--text-dim)" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-dim)' }}>
          <div>Navigation: <kbd style={{ background: 'var(--bg-subtle)', padding: '0.15rem 0.4rem', borderRadius: '0.25rem' }}>Esc</kbd> to close</div>
          <div>Shortcut: <kbd style={{ background: 'var(--bg-subtle)', padding: '0.15rem 0.4rem', borderRadius: '0.25rem' }}>Ctrl+K</kbd></div>
        </div>
      </div>
    </div>
  );
}
