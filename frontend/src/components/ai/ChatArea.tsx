import React, { useState, useRef, useEffect } from 'react';
import { useChat } from '../../context/ChatContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import MarkdownRenderer from '../common/MarkdownRenderer';
import CommandMenu from '../common/CommandMenu';
import PromptCards from './PromptCards';
import VoiceRecorder from './VoiceRecorder';
import {
  Sparkles,
  Send,
  Paperclip,
  RotateCcw,
  Copy,
  Check,
  Trash2,
  Edit2,
  FileText,
  X,
  Bot,
  Calendar,
  Search,
  CheckSquare
} from 'lucide-react';

export default function ChatArea() {
  const {
    messages,
    sendMessage,
    isGenerating,
    activeRoutingNotice,
    selectedAgent,
    setSelectedAgent
  } = useChat();
  const { addToast } = useWorkspace();

  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState<File[]>([]);
  const [isCommandMenuOpen, setIsCommandMenuOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<number | string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating, activeRoutingNotice]);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setInput(val);
    if (val.startsWith('/') && !val.includes(' ')) {
      setIsCommandMenuOpen(true);
    } else {
      setIsCommandMenuOpen(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = async () => {
    if ((!input.trim() && attachments.length === 0) || isGenerating) return;
    const textToSend = input;
    setInput('');
    setAttachments([]);
    setIsCommandMenuOpen(false);
    await sendMessage(textToSend);
  };

  const handleSelectPrompt = (prompt: string) => {
    sendMessage(prompt);
  };

  const handleSelectCommand = (cmd: string) => {
    setInput(cmd);
    setIsCommandMenuOpen(false);
    textareaRef.current?.focus();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files);
      setAttachments(prev => [...prev, ...files]);
      addToast({
        title: 'File Attached',
        message: `${files[0].name} is ready for analysis.`,
        type: 'info'
      });
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleCopy = (text: string, id: number | string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    addToast({ title: 'Copied to clipboard', type: 'info' });
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleRegenerate = () => {
    const lastUserMsg = [...messages].reverse().find(m => m.role === 'user');
    if (lastUserMsg) {
      sendMessage(lastUserMsg.content);
    }
  };

  const getAgentIcon = (agent?: string) => {
    if (agent === 'scheduler') return <Calendar size={15} color="#7C4DFF" />;
    if (agent === 'researcher') return <Search size={15} color="#06B6D4" />;
    if (agent === 'summarizer') return <FileText size={15} color="#EC4899" />;
    if (agent === 'tasks') return <CheckSquare size={15} color="#10B981" />;
    return <Sparkles size={15} color="var(--primary)" />;
  };

  return (
    <div className="chat-workspace">
      {/* Messages Scroll Area */}
      <div className="chat-messages-container">
        {messages.length === 0 ? (
          <div className="welcome-hero">
            <div
              className="welcome-icon-glow"
              style={{
                borderRadius: '1.25rem',
                overflow: 'hidden',
                border: '2px solid rgba(6, 182, 212, 0.45)',
                boxShadow: '0 0 25px rgba(6, 182, 212, 0.45)',
                background: '#090D16'
              }}
            >
              <img
                src="/chatvj-logo.png"
                alt="ChatVJ"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
            <h1>
              Hello, I&apos;m <span>ChatVJ</span>
            </h1>
            <p>
              Your intelligent productivity assistant powered by Google Gemini and autonomous agents.
            </p>
            <p style={{ marginTop: '0.25rem', color: 'var(--text-dim)', fontSize: '0.9rem' }}>
              Ask anything, schedule events, research topics, or summarize documents.
            </p>

            <div style={{ marginTop: '2rem' }}>
              <PromptCards onSelectPrompt={handleSelectPrompt} />
            </div>
          </div>
        ) : (
          <div className="message-list">
            {messages.map((msg, idx) => (
              <div key={msg.id || idx} className={`message-item ${msg.role}`}>
                <div className="message-avatar">
                  {msg.role === 'user' ? (
                    'U'
                  ) : (
                    <img
                      src="/chatvj-avatar.png"
                      alt="ChatVJ"
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                  )}
                </div>

                <div className="message-body-wrapper">
                  {/* Agent routing badge on assistant replies */}
                  {msg.role === 'assistant' && msg.agent && (
                    <div className="agent-routing-pill">
                      {getAgentIcon(msg.agent)}
                      <span style={{ textTransform: 'capitalize' }}>
                        {msg.agent} Agent
                      </span>
                    </div>
                  )}

                  <div className="message-bubble">
                    <MarkdownRenderer content={msg.content} />

                    {/* Rich Event or Task Cards attached to message */}
                    {msg.meta_data?.event_card && (
                      <div
                        style={{
                          marginTop: '0.75rem',
                          padding: '0.75rem 1rem',
                          backgroundColor: 'var(--bg-subtle)',
                          borderRadius: '0.65rem',
                          borderLeft: `4px solid ${msg.meta_data.event_card.color || 'var(--primary)'}`
                        }}
                      >
                        <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>
                          {msg.meta_data.event_card.title}
                        </div>
                        <div style={{ fontSize: '0.775rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                          📅 {msg.meta_data.event_card.time}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Message Action Toolbar */}
                  <div className="message-actions-bar">
                    {msg.role === 'assistant' ? (
                      <>
                        <button
                          className="msg-action-btn"
                          onClick={() => handleCopy(msg.content, msg.id)}
                          title="Copy text"
                        >
                          {copiedId === msg.id ? <Check size={13} color="var(--success)" /> : <Copy size={13} />}
                          <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                        </button>
                        <button
                          className="msg-action-btn"
                          onClick={handleRegenerate}
                          title="Regenerate response"
                        >
                          <RotateCcw size={13} />
                          <span>Regenerate</span>
                        </button>
                      </>
                    ) : (
                      <button
                        className="msg-action-btn"
                        onClick={() => {
                          setInput(msg.content);
                          textareaRef.current?.focus();
                        }}
                        title="Edit prompt"
                      >
                        <Edit2 size={13} />
                        <span>Edit</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {/* Live routing and thinking indicator */}
            {isGenerating && (
              <div className="message-item assistant">
                <div className="message-avatar">
                  <img
                    src="/chatvj-avatar.png"
                    alt="ChatVJ"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                </div>
                <div className="message-body-wrapper">
                  {activeRoutingNotice && (
                    <div className="agent-routing-pill" style={{ animation: 'pulseDot 1.5s infinite' }}>
                      <Sparkles size={14} />
                      <span>{activeRoutingNotice}</span>
                    </div>
                  )}
                  <div className="message-bubble" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minHeight: '42px' }}>
                    <div className="typing-indicator">
                      <div className="typing-dot"></div>
                      <div className="typing-dot"></div>
                      <div className="typing-dot"></div>
                    </div>
                    <span style={{ fontSize: '0.825rem', color: 'var(--text-dim)' }}>ChatVJ is thinking...</span>

                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Composer Input Area */}
      <div className="chat-composer-wrapper">
        <div className="chat-composer-box" style={{ position: 'relative' }}>
          {/* Slash Commands Dropdown Menu */}
          <CommandMenu
            isOpen={isCommandMenuOpen}
            onSelect={handleSelectCommand}
            filter={input.replace('/', '')}
          />

          {/* Attachment Chips Preview */}
          {attachments.length > 0 && (
            <div className="attachment-chips-row">
              {attachments.map((file, idx) => (
                <div key={idx} className="file-chip">
                  <FileText size={14} color="var(--primary)" />
                  <span style={{ maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {file.name}
                  </span>
                  <button className="file-chip-remove" onClick={() => removeAttachment(idx)}>
                    <X size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Input Textarea */}
          <div className="composer-input-row">
            <textarea
              ref={textareaRef}
              className="chat-textarea"
              placeholder="Ask anything, schedule meetings, or type / for commands..."
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              rows={1}
            />
            <button
              className="composer-send-btn"
              onClick={handleSend}
              disabled={(!input.trim() && attachments.length === 0) || isGenerating}
              title="Send Message"
            >
              <Send size={16} />
            </button>
          </div>

          {/* Composer Tools Bar */}
          <div className="composer-actions-row">
            <div className="composer-tools-left">
              {/* File Attachment Button */}
              <button
                type="button"
                className="composer-tool-btn"
                onClick={() => fileInputRef.current?.click()}
                title="Attach Document / PDF / Image"
              >
                <Paperclip size={16} />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.docx,.txt,.csv,.json,.md,image/*"
                style={{ display: 'none' }}
                onChange={handleFileUpload}
              />

              {/* Speech-to-Text Voice Recording Button */}
              <VoiceRecorder onTranscript={text => setInput(prev => (prev ? `${prev} ${text}` : text))} />

              {/* Slash Command Helper Button */}
              <button
                type="button"
                className="composer-tool-btn"
                onClick={() => {
                  setInput('/');
                  setIsCommandMenuOpen(true);
                  textareaRef.current?.focus();
                }}
                title="Smart Commands"
              >
                <Sparkles size={16} />
              </button>
            </div>

            {/* Interactive Agent Switcher Pill */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)', fontWeight: 600 }}>Active Agent:</span>
              <select
                value={selectedAgent}
                onChange={e => setSelectedAgent(e.target.value)}
                style={{
                  padding: '0.2rem 0.6rem',
                  borderRadius: '0.5rem',
                  border: '1px solid var(--primary-border)',
                  backgroundColor: 'var(--primary-light)',
                  color: 'var(--primary)',
                  fontSize: '0.725rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                <option value="orchestrator">🤖 Orchestrator (Auto)</option>
                <option value="scheduler">📅 Scheduler (Calendar)</option>
                <option value="researcher">🔍 Researcher (Web/Docs)</option>
                <option value="summarizer">📄 Summarizer (RAG)</option>
                <option value="coding">💻 Coding Agent</option>
                <option value="tasks">✅ Tasks & Sprints</option>
              </select>
            </div>
          </div>
        </div>

        <div className="composer-hint">
          <span>Enter</span> to send &middot; <span>Shift+Enter</span> for new line &middot; <span>/</span> for commands
        </div>
      </div>
    </div>
  );
}
