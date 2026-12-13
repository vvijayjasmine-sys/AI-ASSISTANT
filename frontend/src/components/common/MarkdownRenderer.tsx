import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Copy, Check } from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
}

export default function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopyCode = (codeText: string, idx: number) => {
    navigator.clipboard.writeText(codeText);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="markdown-body" style={{ color: 'inherit', fontSize: 'inherit', lineHeight: 1.6 }}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code({ node, inline, className, children, ...props }: any) {
            const match = /language-(\w+)/.exec(className || '');
            const codeString = String(children).replace(/\n$/, '');

            if (!inline && match) {
              const lang = match[1];
              const uniqueKey = Math.random();
              return (
                <div
                  style={{
                    position: 'relative',
                    margin: '0.75rem 0',
                    borderRadius: '0.65rem',
                    overflow: 'hidden',
                    border: '1px solid var(--border-light)',
                    backgroundColor: 'var(--bg-subtle)'
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.35rem 0.75rem',
                      backgroundColor: 'rgba(0,0,0,0.05)',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      color: 'var(--text-muted)'
                    }}
                  >
                    <span>{lang}</span>
                    <button
                      onClick={() => handleCopyCode(codeString, 1)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        background: 'none',
                        border: 'none',
                        color: 'inherit',
                        cursor: 'pointer',
                        fontSize: '0.725rem'
                      }}
                    >
                      {copiedIndex === 1 ? <Check size={13} color="var(--success)" /> : <Copy size={13} />}
                      {copiedIndex === 1 ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <pre
                    style={{
                      padding: '0.875rem',
                      overflowX: 'auto',
                      fontSize: '0.85rem',
                      fontFamily: "'JetBrains Mono', monospace",
                      margin: 0
                    }}
                  >
                    <code>{children}</code>
                  </pre>
                </div>
              );
            }

            return (
              <code
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  padding: '0.15rem 0.35rem',
                  borderRadius: '0.3rem',
                  fontSize: '0.875em',
                  fontFamily: "'JetBrains Mono', monospace"
                }}
                {...props}
              >
                {children}
              </code>
            );
          },
          table({ children }) {
            return (
              <div style={{ overflowX: 'auto', margin: '0.75rem 0' }}>
                <table
                  style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    fontSize: '0.875rem',
                    border: '1px solid var(--border-light)'
                  }}
                >
                  {children}
                </table>
              </div>
            );
          },
          th({ children }) {
            return (
              <th
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  padding: '0.5rem 0.75rem',
                  border: '1px solid var(--border-light)',
                  textAlign: 'left',
                  fontWeight: 600
                }}
              >
                {children}
              </th>
            );
          },
          td({ children }) {
            return (
              <td
                style={{
                  padding: '0.5rem 0.75rem',
                  border: '1px solid var(--border-light)'
                }}
              >
                {children}
              </td>
            );
          },
          blockquote({ children }) {
            return (
              <blockquote
                style={{
                  borderLeft: '3px solid var(--primary)',
                  paddingLeft: '0.75rem',
                  margin: '0.65rem 0',
                  color: 'var(--text-muted)',
                  fontStyle: 'italic'
                }}
              >
                {children}
              </blockquote>
            );
          },
          ul({ children }) {
            return <ul style={{ paddingLeft: '1.25rem', margin: '0.5rem 0' }}>{children}</ul>;
          },
          ol({ children }) {
            return <ol style={{ paddingLeft: '1.25rem', margin: '0.5rem 0' }}>{children}</ol>;
          },
          li({ children }) {
            return <li style={{ marginBottom: '0.25rem' }}>{children}</li>;
          },
          p({ children }) {
            return <p style={{ marginBottom: '0.5rem' }}>{children}</p>;
          },
          h1({ children }) {
            return <h1 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '1rem 0 0.5rem' }}>{children}</h1>;
          },
          h2({ children }) {
            return <h2 style={{ fontSize: '1.2rem', fontWeight: 700, margin: '0.875rem 0 0.4rem' }}>{children}</h2>;
          },
          h3({ children }) {
            return <h3 style={{ fontSize: '1.05rem', fontWeight: 600, margin: '0.75rem 0 0.3rem' }}>{children}</h3>;
          }
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
