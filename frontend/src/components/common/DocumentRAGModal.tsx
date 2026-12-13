import React, { useState } from 'react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useChat } from '../../context/ChatContext';
import {
  X,
  BookOpen,
  FileText,
  Search,
  FileCode,
  FileSpreadsheet,
  ArrowRight,
  Send,
  Sparkles,
  Layers,
  Copy,
  Check
} from 'lucide-react';

interface DocumentRAGModalProps {
  isOpen?: boolean;
  onClose?: () => void;
}

const SUPPORTED_FORMATS = [
  { ext: 'PDF', name: 'Adobe PDF Documents', icon: <FileText size={16} color="#EF4444" />, desc: 'Contracts, research papers, reports & slide decks' },
  { ext: 'DOCX', name: 'Microsoft Word', icon: <FileText size={16} color="#3B82F6" />, desc: 'Project specs, policies, documentation & drafts' },
  { ext: 'TXT / MD', name: 'Markdown & Plain Text', icon: <FileCode size={16} color="#10B981" />, desc: 'Engineering notes, READMEs & sprint agendas' },
  { ext: 'CSV / JSON', name: 'Structured Data', icon: <FileSpreadsheet size={16} color="#F59E0B" />, desc: 'Telemetry records, tabular summaries & exports' }
];

const RAG_PROMPTS = [
  {
    title: 'Executive Summary',
    prompt: 'Summarize the primary objectives, deliverables, and key deadlines from my uploaded documents.'
  },
  {
    title: 'Action Item Extraction',
    prompt: 'Extract all action items, owners, and deliverable dates listed across the meeting notes.'
  },
  {
    title: 'Comparative Analysis',
    prompt: 'Compare the architecture proposals in the attached documents and highlight trade-offs in scalability.'
  },
  {
    title: 'Specific Clause & Risk Search',
    prompt: 'Identify any liability, SLA commitments, or termination terms specified in the agreement.'
  }
];

export default function DocumentRAGModal(props: DocumentRAGModalProps) {
  const { setActiveTab, addToast, isRAGGuideOpen, closeRAGGuide } = useWorkspace();
  const { setSelectedAgent, sendMessage } = useChat();
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const visible = props.isOpen !== undefined ? props.isOpen : isRAGGuideOpen;
  const handleClose = props.onClose || closeRAGGuide;

  if (!visible) return null;

  const handleCopyPrompt = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    addToast({ title: 'Prompt Copied', message: 'Ready to paste in chat or documents workspace.', type: 'info' });
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const handleTryInChat = (promptText: string) => {
    setSelectedAgent('summarizer');
    setActiveTab('chat');
    handleClose();
    addToast({
      title: 'Doc Summarizer Selected',
      message: 'Running document query in AI Chat...',
      type: 'success'
    });
    sendMessage(promptText);
  };

  const handleGoToDocuments = () => {
    setActiveTab('documents');
    handleClose();
  };

  return (
    <div className="modal-overlay" onClick={handleClose} style={{ zIndex: 100 }}>
      <div
        className="modal-content"
        onClick={e => e.stopPropagation()}
        style={{
          maxWidth: '740px',
          width: '94vw',
          maxHeight: '88vh',
          overflowY: 'auto',
          padding: '1.75rem',
          borderRadius: '1.25rem',
          border: '1px solid var(--border-light)',
          backgroundColor: 'var(--bg-card)',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.35)'
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1.25rem',
            paddingBottom: '1rem',
            borderBottom: '1px solid var(--border-light)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '0.65rem',
                backgroundColor: 'rgba(236, 72, 153, 0.12)',
                border: '1px solid rgba(236, 72, 153, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <BookOpen size={20} color="#EC4899" />
            </div>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text-main)' }}>
                Document RAG & Multi-Format Intelligence
              </h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Ask questions, synthesize insights, and extract data across your uploaded files
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-dim)',
              padding: '0.35rem',
              borderRadius: '0.5rem'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* 3-Step RAG Pipeline */}
        <div style={{ marginBottom: '1.5rem' }}>
          <h4
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              color: 'var(--text-dim)',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              marginBottom: '0.75rem'
            }}
          >
            The Retrieval-Augmented Generation (RAG) Pipeline
          </h4>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '0.75rem'
            }}
          >
            <div
              style={{
                padding: '1rem',
                backgroundColor: 'var(--bg-subtle)',
                borderRadius: '0.85rem',
                border: '1px solid var(--border-light)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                <Layers size={16} color="#EC4899" />
                <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-main)' }}>1. Chunking & Indexing</span>
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                Uploaded documents are segmented into semantic chunks with high-density vector embeddings.
              </p>
            </div>

            <div
              style={{
                padding: '1rem',
                backgroundColor: 'var(--bg-subtle)',
                borderRadius: '0.85rem',
                border: '1px solid var(--border-light)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                <Search size={16} color="#3B82F6" />
                <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-main)' }}>2. Semantic Search</span>
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                Cosine similarity retrieves the exact passages and paragraphs directly answering your prompt.
              </p>
            </div>

            <div
              style={{
                padding: '1rem',
                backgroundColor: 'var(--bg-subtle)',
                borderRadius: '0.85rem',
                border: '1px solid var(--border-light)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                <Sparkles size={16} color="#10B981" />
                <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-main)' }}>3. Gemini Synthesis</span>
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                Gemini 1.5 Flash synthesizes clean, accurate answers backed by verified file context.
              </p>
            </div>
          </div>
        </div>

        {/* Supported Formats */}
        <div style={{ marginBottom: '1.5rem' }}>
          <h4
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              color: 'var(--text-dim)',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              marginBottom: '0.75rem'
            }}
          >
            Supported File Formats
          </h4>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: '0.65rem'
            }}
          >
            {SUPPORTED_FORMATS.map((fmt, idx) => (
              <div
                key={idx}
                style={{
                  padding: '0.85rem',
                  borderRadius: '0.85rem',
                  border: '1px solid var(--border-light)',
                  backgroundColor: 'var(--bg-subtle)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.65rem'
                }}
              >
                <div style={{ marginTop: '2px' }}>{fmt.icon}</div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.2rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-main)' }}>{fmt.ext}</span>
                    <span style={{ fontSize: '0.675rem', color: 'var(--text-dim)' }}>{fmt.name}</span>
                  </div>
                  <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)', lineHeight: 1.3 }}>
                    {fmt.desc}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Ready-To-Use Example Prompts */}
        <div style={{ marginBottom: '1.5rem' }}>
          <h4
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              color: 'var(--text-dim)',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              marginBottom: '0.75rem'
            }}
          >
            Ready-to-Use Document RAG Prompts
          </h4>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {RAG_PROMPTS.map((item, idx) => (
              <div
                key={idx}
                style={{
                  padding: '0.85rem 1rem',
                  borderRadius: '0.85rem',
                  border: '1px solid var(--border-light)',
                  backgroundColor: 'var(--bg-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.75rem'
                }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.825rem', color: 'var(--primary)', marginBottom: '0.2rem' }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: '0.775rem', color: 'var(--text-main)', lineHeight: 1.35 }}>
                    "{item.prompt}"
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.4rem', flexShrink: 0 }}>
                  <button
                    type="button"
                    onClick={() => handleCopyPrompt(item.prompt, idx)}
                    title="Copy Prompt"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                      padding: '0.45rem 0.65rem',
                      borderRadius: '0.5rem',
                      border: '1px solid var(--border-light)',
                      backgroundColor: 'var(--bg-card)',
                      color: 'var(--text-main)',
                      fontSize: '0.725rem',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    {copiedIdx === idx ? <Check size={13} color="var(--success)" /> : <Copy size={13} />}
                    {copiedIdx === idx ? 'Copied' : 'Copy'}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTryInChat(item.prompt)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      padding: '0.45rem 0.75rem',
                      borderRadius: '0.5rem',
                      backgroundColor: '#EC4899',
                      color: '#FFFFFF',
                      border: 'none',
                      fontSize: '0.725rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      boxShadow: '0 2px 6px rgba(236, 72, 153, 0.3)'
                    }}
                  >
                    <Send size={12} />
                    Try in Chat
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Actions */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: '1rem',
            borderTop: '1px solid var(--border-light)'
          }}
        >
          <span style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>
            📄 Upload your PDFs and DOCX files in the Documents Workspace to start chatting with them.
          </span>
          <button
            onClick={handleGoToDocuments}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.6rem 1.2rem',
              borderRadius: '0.65rem',
              backgroundColor: '#EC4899',
              color: 'white',
              border: 'none',
              fontWeight: 700,
              fontSize: '0.825rem',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(236, 72, 153, 0.3)'
            }}
          >
            <span>Open Documents Workspace</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
