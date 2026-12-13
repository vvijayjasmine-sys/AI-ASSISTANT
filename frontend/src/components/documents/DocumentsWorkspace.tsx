import React, { useState, useEffect, useRef } from 'react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useChat } from '../../context/ChatContext';
import { api } from '../../services/api';
import MarkdownRenderer from '../common/MarkdownRenderer';
import {
  FileText,
  Upload,
  Search,
  Star,
  Trash2,
  Eye,
  MessageSquare,
  Sparkles,
  Download,
  X,
  FileSpreadsheet,
  FileCode,
  File,
  Copy,
  Check,
  Zap,
  Layers,
  ArrowRight,
  Plus,
  ShieldCheck,
  BookOpen,
  Filter,
  CheckSquare,
  Share2
} from 'lucide-react';

interface SampleDoc {
  title: string;
  category: string;
  mode: string;
  text: string;
}

const SAMPLE_DOCS: SampleDoc[] = [
  {
    title: '📊 Q3 Enterprise AI Architecture & Multi-Agent Roadmap 2026',
    category: 'Engineering & Strategy',
    mode: 'dossier',
    text: `Q3 ENTERPRISE AI ARCHITECTURE & MULTI-AGENT ROADMAP (2026)
Executive Summary:
The organization is transitioning from monolithic LLM prompt chains to an autonomous multi-agent fleet. The new architecture leverages Google Gemini Flash Live for low-latency reasoning and vector embeddings for semantic document retrieval.

Key Milestones Achieved:
1. Fleet Orchestration: Deployed 8 specialized domain agents with sub-second intent classification.
2. Latency Optimization: Reduced average document synthesis latency from 3.8s to 820ms using dynamic streaming and candidate fallback.
3. Security & Governance: Implemented strict role-based access control (RBAC) and Firebase real-time encryption.

Action Items for Q4:
- Scale document RAG vector indexing to support 50,000 enterprise PDF pages (Lead: Alex, Deadline: Nov 15).
- Integrate automated benchmark telemetry and token expenditure monitoring (Lead: Sarah, Deadline: Nov 28).
- Finalize SOC-2 compliance certification audit (Lead: Security Team, Deadline: Dec 10).`
  },
  {
    title: '📜 Multi-Agent Retrieval Augmented Generation (RAG) Whitepaper',
    category: 'Research',
    mode: 'executive',
    text: `MULTI-AGENT RETRIEVAL-AUGMENTED GENERATION (RAG) IN HIGH-THROUGHPUT WORKSPACES
Abstract:
Traditional single-pass RAG pipelines suffer from context dilution and relevance degradation when querying multi-thousand-page corpora. This whitepaper introduces hierarchical semantic chunking paired with dual-stage reranking.

Core Findings:
- Dual-Stage Reranking improves answer precision by 34.2% compared to standard cosine similarity.
- Specialized Summarizer agents reduce hallucination rates from 8.7% down to under 0.4% on complex financial reports.
- Semantic caching saves up to 48% of token costs on repeated corporate queries.`
  },
  {
    title: '⚖️ Enterprise Cloud SLA, Privacy & Data Compliance Agreement',
    category: 'Legal & Compliance',
    mode: 'swot_risk',
    text: `ENTERPRISE CLOUD SERVICE LEVEL AGREEMENT & DATA COMPLIANCE
1. Service Availability: The provider guarantees 99.95% monthly uptime. Downtime exceeding 0.05% triggers a 10% credit.
2. Data Ownership: All client data, document uploads, and vector representations remain the exclusive intellectual property of the client.
3. Retention & Deletion: Upon workspace termination, all indices and SQLite/Firestore documents will be cryptographically expunged within 14 calendar days.
4. Security Audits: Annual third-party penetration testing and continuous vulnerability scanning are mandatory.`
  }
];

export default function DocumentsWorkspace() {
  const { addToast, setActiveTab } = useWorkspace();
  const { sendMessage } = useChat();

  const [activeView, setActiveView] = useState<'summarizer' | 'vault'>('summarizer');
  const [documents, setDocuments] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('ALL');
  const [isUploading, setIsUploading] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<any | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  // Summarizer Studio State
  const [summarizeTitle, setSummarizeTitle] = useState(SAMPLE_DOCS[0].title);
  const [summarizeTextContent, setSummarizeTextContent] = useState(SAMPLE_DOCS[0].text);
  const [summaryMode, setSummaryMode] = useState('dossier');
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [generatedSummary, setGeneratedSummary] = useState<string | null>(null);
  const [summaryMeta, setSummaryMeta] = useState<any | null>(null);
  const [copied, setCopied] = useState(false);

  // RAG Q&A state
  const [isRagOpen, setIsRagOpen] = useState(false);
  const [ragQuestion, setRagQuestion] = useState('');
  const [ragAnswer, setRagAnswer] = useState<any | null>(null);
  const [isQuerying, setIsQuerying] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadDocs = async () => {
    try {
      const res = await api.listDocuments();
      if (Array.isArray(res)) setDocuments(res);
    } catch {}
  };

  useEffect(() => {
    loadDocs();
  }, []);

  const handleLoadSample = (sample: SampleDoc) => {
    setSummarizeTitle(sample.title);
    setSummarizeTextContent(sample.text);
    setSummaryMode(sample.mode);
    setGeneratedSummary(null);
    addToast({
      title: 'Sample Document Loaded',
      message: `${sample.title.slice(0, 35)}... ready for summarization.`,
      type: 'info'
    });
  };

  const handleRunSummarizer = async () => {
    if (!summarizeTextContent.trim()) return;

    setIsSummarizing(true);
    setGeneratedSummary(null);
    setSummaryMeta(null);

    const startTime = Date.now();
    try {
      const res = await api.summarizeText(
        summarizeTextContent,
        summarizeTitle,
        summaryMode,
        'gemini-flash-latest',
        false
      );

      const latencyMs = Date.now() - startTime;
      const text = res?.summary || res?.content;
      if (text) {
        setGeneratedSummary(text);
        setSummaryMeta({
          latency: `${latencyMs}ms`,
          model: res?.model || 'Gemini Flash Live',
          mode: summaryMode
        });
        addToast({
          title: 'Document Summarized',
          message: 'Document Intelligence synthesized structured report.',
          type: 'success'
        });
      }
    } catch {
      addToast({
        title: 'Summarization Failed',
        message: 'Could not summarize document.',
        type: 'error'
      });
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setIsUploading(true);
      try {
        const newDoc = await api.uploadDocument(file);
        if (newDoc) {
          setDocuments(prev => [newDoc, ...prev]);
          addToast({
            title: 'Document Uploaded & Parsed',
            message: `${newDoc.filename} is indexed for AI Q&A and Summarization.`,
            type: 'success'
          });
        }
      } catch {
        addToast({ title: 'Upload Failed', message: 'Could not parse document text.', type: 'error' });
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleToggleFavorite = async (docId: number) => {
    await api.toggleDocumentFavorite(docId);
    setDocuments(prev =>
      prev.map(d => (d.id === docId ? { ...d, is_favorite: !d.is_favorite } : d))
    );
  };

  const handleDeleteDoc = async (docId: number) => {
    await api.deleteDocument(docId);
    setDocuments(prev => prev.filter(d => d.id !== docId));
    addToast({ title: 'Document deleted', type: 'info' });
  };

  const handleOpenPreview = (doc: any) => {
    setSelectedDoc(doc);
    setIsPreviewOpen(true);
  };

  const handleOpenRag = (doc: any) => {
    setSelectedDoc(doc);
    setRagQuestion('');
    setRagAnswer(null);
    setIsRagOpen(true);
  };

  const handleRunRag = async () => {
    if (!selectedDoc || !ragQuestion.trim() || isQuerying) return;
    setIsQuerying(true);
    try {
      const res = await api.queryDocument(selectedDoc.id, ragQuestion, 'gemini-flash-latest');
      setRagAnswer(res);
    } catch {
      addToast({ title: 'Query Failed', type: 'error' });
    } finally {
      setIsQuerying(false);
    }
  };

  const handleCopySummary = () => {
    if (!generatedSummary) return;
    navigator.clipboard.writeText(generatedSummary);
    setCopied(true);
    addToast({ title: 'Summary copied to clipboard', type: 'info' });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadSummary = () => {
    if (!generatedSummary) return;
    const blob = new Blob([generatedSummary], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `doc_summary_${Date.now()}.md`;
    a.click();
    addToast({ title: 'Summary downloaded', type: 'success' });
  };

  const handleSendToChat = () => {
    if (!generatedSummary) return;
    sendMessage(`Here is the Document Summary for "${summarizeTitle}":\n\n${generatedSummary}`);
    setActiveTab('chat');
  };

  const handleCreateTaskFromSummary = async () => {
    if (!generatedSummary) return;
    try {
      await api.createTask({
        title: `Execute Action Items: ${summarizeTitle.slice(0, 40)}`,
        description: `Generated from Document Summarizer.\n\n` + generatedSummary.slice(0, 300) + '...',
        priority: 'high',
        category: 'Work',
        subtasks: [
          { id: 1, title: 'Review core executive takeaways with stakeholders', completed: false },
          { id: 2, title: 'Assign ownership for deliverables and target dates', completed: false },
          { id: 3, title: 'Archive summary dossier in workspace knowledge base', completed: false }
        ]
      });
      addToast({
        title: 'Task Created',
        message: 'Action items added to Task Board with subtasks.',
        type: 'success'
      });
    } catch {
      addToast({ title: 'Could not create task', type: 'error' });
    }
  };

  const formatBytes = (bytes: number) => {
    if (!bytes) return '0 B';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  };

  const getFileIcon = (type: string) => {
    const t = type?.toLowerCase();
    if (t === 'pdf') return <FileText size={24} color="#EF4444" />;
    if (t === 'docx' || t === 'doc') return <FileText size={24} color="#3B82F6" />;
    if (t === 'csv' || t === 'xlsx') return <FileSpreadsheet size={24} color="#10B981" />;
    if (t === 'json' || t === 'md' || t === 'py') return <FileCode size={24} color="#8B5CF6" />;
    return <File size={24} color="var(--primary)" />;
  };

  const filteredDocs = documents.filter(doc => {
    const matchesSearch =
      doc.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (doc.summary && doc.summary.toLowerCase().includes(searchQuery.toLowerCase()));
    if (filterType === 'ALL') return matchesSearch;
    if (filterType === 'FAV') return matchesSearch && doc.is_favorite;
    return matchesSearch && doc.file_type?.toLowerCase() === filterType.toLowerCase();
  });

  return (
    <div className="view-container">
      {/* Top Banner with Doc Intelligence Telemetry */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.15), rgba(99, 102, 241, 0.1), var(--bg-card))',
          border: '1px solid var(--border-light)',
          borderRadius: '1.5rem',
          padding: '1.75rem 2rem',
          marginBottom: '1.5rem',
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1.25rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '1.1rem',
              backgroundColor: 'rgba(236, 72, 153, 0.15)',
              border: '1px solid rgba(236, 72, 153, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 20px rgba(236, 72, 153, 0.25)'
            }}
          >
            <FileText size={28} color="#EC4899" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, margin: 0 }}>Document Intelligence & Summarizer</h2>
              <span
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  backgroundColor: 'rgba(16, 185, 129, 0.15)',
                  color: 'var(--success)',
                  padding: '0.15rem 0.55rem',
                  borderRadius: '1rem'
                }}
              >
                ● Gemini Flash Live
              </span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: 0, maxWidth: '640px' }}>
              Multi-format executive summaries, decision matrices, risk audits, and grounded RAG question answering.
            </p>
          </div>
        </div>

        {/* View Switcher Pills */}
        <div style={{ display: 'flex', gap: '0.4rem', backgroundColor: 'var(--bg-subtle)', padding: '0.35rem', borderRadius: '0.85rem', border: '1px solid var(--border-light)' }}>
          <button
            onClick={() => setActiveView('summarizer')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '0.65rem',
              fontSize: '0.825rem',
              fontWeight: 700,
              border: 'none',
              backgroundColor: activeView === 'summarizer' ? '#EC4899' : 'transparent',
              color: activeView === 'summarizer' ? 'white' : 'var(--text-muted)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              transition: 'all 0.15s ease'
            }}
          >
            <Sparkles size={14} />
            <span>Summarizer Studio</span>
          </button>

          <button
            onClick={() => setActiveView('vault')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '0.65rem',
              fontSize: '0.825rem',
              fontWeight: 700,
              border: 'none',
              backgroundColor: activeView === 'vault' ? '#EC4899' : 'transparent',
              color: activeView === 'vault' ? 'white' : 'var(--text-muted)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              transition: 'all 0.15s ease'
            }}
          >
            <BookOpen size={14} />
            <span>Knowledge Vault ({documents.length})</span>
          </button>
        </div>
      </div>

      {/* =========================================================================
         VIEW 1: SUMMARIZER STUDIO
      ========================================================================= */}
      {activeView === 'summarizer' && (
        <div>
          {/* Mode Selector Pills */}
          <div style={{ display: 'flex', gap: '0.45rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
            {[
              { id: 'executive', label: '⚡ 1-Min Executive Brief', desc: 'Fast, high-impact overview' },
              { id: 'action_items', label: '🔑 Decisions & Action Matrix', desc: 'Tasks, owners, and deadlines' },
              { id: 'dossier', label: '📊 Comprehensive Dossier', desc: 'Multi-section thematic breakdown' },
              { id: 'swot_risk', label: '🛡️ SWOT & Risk Compliance', desc: 'Strengths, risks, and mitigations' }
            ].map(m => (
              <button
                key={m.id}
                onClick={() => setSummaryMode(m.id)}
                style={{
                  padding: '0.55rem 1.15rem',
                  borderRadius: '0.85rem',
                  fontSize: '0.825rem',
                  fontWeight: 700,
                  border: '1px solid var(--border-light)',
                  backgroundColor: summaryMode === m.id ? '#EC4899' : 'var(--bg-card)',
                  color: summaryMode === m.id ? 'white' : 'var(--text-muted)',
                  cursor: 'pointer',
                  boxShadow: summaryMode === m.id ? '0 4px 14px rgba(236, 72, 153, 0.3)' : 'var(--shadow-xs)',
                  transition: 'all 0.15s ease'
                }}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Two-Column Workbench Layout */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.5rem' }}>
            {/* Left Column: Sample Documents & Input */}
            <div>
              {/* Sample Documents */}
              <div
                style={{
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border-light)',
                  borderRadius: '1.25rem',
                  padding: '1.25rem',
                  marginBottom: '1.25rem',
                  boxShadow: 'var(--shadow-xs)'
                }}
              >
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', marginBottom: '0.65rem' }}>
                  Pre-Loaded Knowledge Samples (Click to Load)
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  {SAMPLE_DOCS.map((sample, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleLoadSample(sample)}
                      style={{
                        textAlign: 'left',
                        padding: '0.6rem 0.85rem',
                        borderRadius: '0.65rem',
                        backgroundColor: summarizeTitle === sample.title ? 'rgba(236, 72, 153, 0.12)' : 'var(--bg-subtle)',
                        border: `1px solid ${summarizeTitle === sample.title ? '#EC4899' : 'var(--border-light)'}`,
                        color: 'var(--text-main)',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      <span style={{ lineHeight: 1.4 }}>{sample.title}</span>
                      <ArrowRight size={13} color="var(--text-dim)" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Input Form Box */}
              <div
                style={{
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border-light)',
                  borderRadius: '1.25rem',
                  padding: '1.5rem',
                  boxShadow: 'var(--shadow-sm)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem'
                }}
              >
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                    Document Title / Subject
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Q3 Roadmap Review, Architecture Whitepaper..."
                    value={summarizeTitle}
                    onChange={e => setSummarizeTitle(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.65rem 0.875rem',
                      borderRadius: '0.65rem',
                      border: '1px solid var(--border-light)',
                      backgroundColor: 'var(--bg-subtle)',
                      color: 'var(--text-main)',
                      fontSize: '0.85rem',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <label style={{ fontSize: '0.8rem', fontWeight: 700 }}>
                      Document Text / Raw Content
                    </label>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>
                      {summarizeTextContent.length} chars
                    </span>
                  </div>
                  <textarea
                    rows={8}
                    placeholder="Paste report text, meeting transcripts, or document sections here..."
                    value={summarizeTextContent}
                    onChange={e => setSummarizeTextContent(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      borderRadius: '0.75rem',
                      border: '1px solid var(--border-light)',
                      backgroundColor: 'var(--bg-subtle)',
                      color: 'var(--text-main)',
                      fontSize: '0.825rem',
                      lineHeight: 1.5,
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <button
                  onClick={handleRunSummarizer}
                  disabled={isSummarizing || !summarizeTextContent.trim()}
                  style={{
                    width: '100%',
                    padding: '0.85rem 1.5rem',
                    backgroundColor: '#EC4899',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.85rem',
                    fontWeight: 700,
                    fontSize: '0.95rem',
                    cursor: isSummarizing || !summarizeTextContent.trim() ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    boxShadow: '0 4px 15px rgba(236, 72, 153, 0.35)'
                  }}
                >
                  <Sparkles size={17} className={isSummarizing ? 'animate-spin' : ''} />
                  <span>{isSummarizing ? 'Synthesizing with Gemini AI...' : 'Generate Structured Summary'}</span>
                </button>
              </div>
            </div>

            {/* Right Column: Output Preview Canvas */}
            <div
              style={{
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-light)',
                borderRadius: '1.25rem',
                padding: '1.5rem',
                boxShadow: 'var(--shadow-sm)',
                display: 'flex',
                flexDirection: 'column',
                minHeight: '520px',
                maxHeight: '780px'
              }}
            >
              {/* Output Header */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingBottom: '0.85rem',
                  borderBottom: '1px solid var(--border-light)',
                  marginBottom: '1rem',
                  flexWrap: 'wrap',
                  gap: '0.5rem'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <FileText size={17} color="#EC4899" />
                  <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>Intelligence Summary</span>
                  {summaryMeta && (
                    <span
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        backgroundColor: 'rgba(236, 72, 153, 0.15)',
                        color: '#EC4899',
                        padding: '0.15rem 0.5rem',
                        borderRadius: '1rem'
                      }}
                    >
                      {summaryMeta.mode.toUpperCase()}
                    </span>
                  )}
                </div>

                {generatedSummary && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <button className="action-icon-btn" onClick={handleCopySummary} title="Copy Summary">
                      {copied ? <Check size={15} color="var(--success)" /> : <Copy size={15} />}
                    </button>
                    <button className="action-icon-btn" onClick={handleDownloadSummary} title="Download Markdown">
                      <Download size={15} />
                    </button>
                    <button className="action-icon-btn" onClick={handleSendToChat} title="Send to Chat">
                      <MessageSquare size={15} color="#EC4899" />
                    </button>
                    <button
                      onClick={handleCreateTaskFromSummary}
                      style={{
                        padding: '0.35rem 0.75rem',
                        borderRadius: '0.6rem',
                        backgroundColor: 'var(--bg-subtle)',
                        border: '1px solid var(--border-light)',
                        color: 'var(--text-main)',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.35rem'
                      }}
                      title="Add Action Items to Tasks"
                    >
                      <Plus size={13} />
                      <span>Create Task</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Output Content Area */}
              <div style={{ flex: 1, overflowY: 'auto', paddingRight: '0.25rem' }}>
                {isSummarizing ? (
                  <div style={{ padding: '6rem 2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    <div className="welcome-icon-glow" style={{ margin: '0 auto 1.25rem', background: 'linear-gradient(135deg, #EC4899, #8B5CF6)' }}>
                      <FileText size={32} />
                    </div>
                    <h4 style={{ fontSize: '1.15rem', fontWeight: 800, margin: '0 0 0.35rem', color: 'var(--text-main)' }}>
                      Document Intelligence is Synthesizing...
                    </h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)', maxWidth: '340px', margin: '0 auto' }}>
                      Extracting key action items, decision matrices, and risk factors with Gemini AI.
                    </p>
                  </div>
                ) : generatedSummary ? (
                  <div>
                    <MarkdownRenderer content={generatedSummary} />
                  </div>
                ) : (
                  <div style={{ padding: '6rem 2rem', textAlign: 'center', color: 'var(--text-dim)' }}>
                    <FileText size={40} color="var(--text-dim)" style={{ margin: '0 auto 1rem', opacity: 0.4 }} />
                    <div style={{ fontWeight: 700, color: 'var(--text-muted)', fontSize: '1rem', marginBottom: '0.35rem' }}>
                      Summarizer Studio Ready
                    </div>
                    <p style={{ fontSize: '0.85rem', maxWidth: '320px', margin: '0 auto' }}>
                      Select a sample document on the left or paste your text, then click &ldquo;Generate Structured Summary&rdquo;.
                    </p>
                  </div>
                )}
              </div>

              {/* Telemetry Footer */}
              {summaryMeta && (
                <div
                  style={{
                    marginTop: '1rem',
                    paddingTop: '0.75rem',
                    borderTop: '1px solid var(--border-light)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '0.725rem',
                    color: 'var(--text-dim)'
                  }}
                >
                  <span>Model: <strong style={{ color: '#EC4899' }}>{summaryMeta.model}</strong></span>
                  <span>Latency: <strong>{summaryMeta.latency}</strong></span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
         VIEW 2: KNOWLEDGE VAULT & RAG Q&A
      ========================================================================= */}
      {activeView === 'vault' && (
        <div>
          {/* Upload Banner */}
          <div
            onClick={() => fileInputRef.current?.click()}
            style={{
              border: '2px dashed #EC4899',
              backgroundColor: 'rgba(236, 72, 153, 0.06)',
              borderRadius: '1.25rem',
              padding: '2rem',
              textAlign: 'center',
              cursor: 'pointer',
              marginBottom: '1.75rem',
              transition: 'all 0.2s ease'
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.txt,.csv,.json,.md"
              style={{ display: 'none' }}
              onChange={handleFileUpload}
            />
            <div className="welcome-icon-glow" style={{ width: '56px', height: '56px', marginBottom: '0.75rem', background: 'linear-gradient(135deg, #EC4899, #6366F1)' }}>
              <Upload size={24} />
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '0.25rem' }}>
              {isUploading ? 'Uploading & Parsing Document...' : 'Upload Knowledge Documents'}
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              Supports PDF, DOCX, TXT, CSV, JSON, Markdown (up to 25MB). Auto-indexed for RAG semantic search.
            </p>
          </div>

          {/* Filter and Search Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem',
              marginBottom: '1.5rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, minWidth: '240px' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border-light)',
                  borderRadius: '0.75rem',
                  padding: '0.5rem 0.875rem',
                  flex: 1
                }}
              >
                <Search size={16} color="var(--text-dim)" />
                <input
                  type="text"
                  placeholder="Search uploaded documents and summaries..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  style={{ border: 'none', outline: 'none', background: 'transparent', width: '100%', fontSize: '0.875rem', color: 'var(--text-main)' }}
                />
              </div>
            </div>

            {/* Filter Chips */}
            <div style={{ display: 'flex', gap: '0.35rem' }}>
              {['ALL', 'PDF', 'DOCX', 'TXT', 'CSV', 'FAV'].map(f => (
                <button
                  key={f}
                  onClick={() => setFilterType(f)}
                  style={{
                    padding: '0.4rem 0.75rem',
                    borderRadius: '2rem',
                    fontSize: '0.775rem',
                    fontWeight: 700,
                    border: '1px solid var(--border-light)',
                    backgroundColor: filterType === f ? '#EC4899' : 'var(--bg-card)',
                    color: filterType === f ? 'white' : 'var(--text-muted)',
                    cursor: 'pointer'
                  }}
                >
                  {f === 'FAV' ? '★ Favorites' : f}
                </button>
              ))}
            </div>
          </div>

          {/* Documents Grid */}
          {filteredDocs.length === 0 ? (
            <div
              style={{
                padding: '3rem 2rem',
                textAlign: 'center',
                backgroundColor: 'var(--bg-card)',
                borderRadius: '1.25rem',
                border: '1px solid var(--border-light)'
              }}
            >
              <FileText size={40} color="var(--text-dim)" style={{ margin: '0 auto 1rem' }} />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>No Documents in Vault</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                Upload a PDF or document above to begin asking AI questions.
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.25rem' }}>
              {filteredDocs.map(doc => (
                <div
                  key={doc.id}
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    border: '1px solid var(--border-light)',
                    borderRadius: '1.25rem',
                    padding: '1.25rem',
                    boxShadow: 'var(--shadow-sm)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    transition: 'transform 0.2s ease, box-shadow 0.2s ease'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        {getFileIcon(doc.file_type)}
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.925rem', wordBreak: 'break-word' }}>
                            {doc.filename}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                            {formatBytes(doc.file_size)} &middot; {doc.file_type?.toUpperCase()}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => handleToggleFavorite(doc.id)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: doc.is_favorite ? '#F59E0B' : 'var(--text-dim)' }}
                      >
                        <Star size={16} fill={doc.is_favorite ? '#F59E0B' : 'none'} />
                      </button>
                    </div>

                    {doc.summary && (
                      <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', marginBottom: '0.75rem', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {doc.summary}
                      </p>
                    )}

                    {doc.key_points && doc.key_points.length > 0 && (
                      <div style={{ marginBottom: '1rem', backgroundColor: 'var(--bg-subtle)', padding: '0.65rem 0.75rem', borderRadius: '0.65rem' }}>
                        <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
                          Key Takeaways
                        </div>
                        {doc.key_points.slice(0, 2).map((kp: string, i: number) => (
                          <div key={i} style={{ fontSize: '0.775rem', color: 'var(--text-main)', marginBottom: '0.2rem' }}>
                            &bull; {kp}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.75rem', borderTop: '1px solid var(--border-light)' }}>
                    <button
                      onClick={() => handleOpenRag(doc)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        padding: '0.4rem 0.75rem',
                        borderRadius: '0.5rem',
                        backgroundColor: 'rgba(236, 72, 153, 0.12)',
                        color: '#EC4899',
                        border: 'none',
                        fontSize: '0.775rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      <Sparkles size={13} />
                      <span>Ask AI</span>
                    </button>

                    <div style={{ display: 'flex', gap: '0.25rem' }}>
                      <button className="action-icon-btn" onClick={() => handleOpenPreview(doc)} title="Preview File">
                        <Eye size={15} />
                      </button>
                      <button className="action-icon-btn" onClick={() => handleDeleteDoc(doc.id)} title="Delete Document">
                        <Trash2 size={15} color="var(--danger)" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* RAG Ask AI Modal */}
      {isRagOpen && selectedDoc && (
        <div className="modal-overlay" onClick={() => setIsRagOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '680px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-light)' }}>
              <div>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#EC4899', textTransform: 'uppercase' }}>
                  Document RAG Intelligence
                </span>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '0.2rem 0 0' }}>{selectedDoc.filename}</h3>
              </div>
              <button onClick={() => setIsRagOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  placeholder="Ask any question about this document..."
                  value={ragQuestion}
                  onChange={e => setRagQuestion(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleRunRag()}
                  autoFocus
                  style={{
                    flex: 1,
                    padding: '0.7rem 1rem',
                    borderRadius: '0.65rem',
                    border: '1px solid var(--border-light)',
                    backgroundColor: 'var(--bg-subtle)',
                    color: 'var(--text-main)',
                    fontSize: '0.9rem',
                    outline: 'none'
                  }}
                />
                <button
                  onClick={handleRunRag}
                  disabled={isQuerying || !ragQuestion.trim()}
                  style={{
                    padding: '0.7rem 1.25rem',
                    backgroundColor: '#EC4899',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.65rem',
                    fontWeight: 700,
                    cursor: isQuerying || !ragQuestion.trim() ? 'not-allowed' : 'pointer'
                  }}
                >
                  {isQuerying ? 'Analyzing...' : 'Ask AI'}
                </button>
              </div>
            </div>

            {/* Answer Display */}
            {ragAnswer && (
              <div style={{ backgroundColor: 'var(--bg-subtle)', borderRadius: '0.875rem', padding: '1.25rem', marginBottom: '1rem' }}>
                <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#EC4899', marginBottom: '0.5rem' }}>
                  Answer from {selectedDoc.filename}:
                </div>
                <MarkdownRenderer content={ragAnswer.answer} />

                {ragAnswer.sources && ragAnswer.sources.length > 0 && (
                  <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-light)' }}>
                    <div style={{ fontSize: '0.725rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
                      Context Matches Used:
                    </div>
                    {ragAnswer.sources.map((s: any, idx: number) => (
                      <div key={idx} style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic', marginBottom: '0.25rem' }}>
                        &ldquo;{s.snippet}&rdquo;
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Full Preview Modal */}
      {isPreviewOpen && selectedDoc && (
        <div className="modal-overlay" onClick={() => setIsPreviewOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '750px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-light)' }}>
              <div>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#EC4899', textTransform: 'uppercase' }}>
                  Document Preview
                </span>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '0.2rem 0 0' }}>{selectedDoc.filename}</h3>
              </div>
              <button onClick={() => setIsPreviewOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ maxHeight: '450px', overflowY: 'auto', backgroundColor: 'var(--bg-subtle)', padding: '1.25rem', borderRadius: '0.875rem' }}>
              <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit', fontSize: '0.875rem', lineHeight: 1.6, margin: 0 }}>
                {selectedDoc.extracted_text || selectedDoc.summary || 'No text extracted.'}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
