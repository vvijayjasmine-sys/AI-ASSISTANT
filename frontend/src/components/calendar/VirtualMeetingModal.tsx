import React, { useState, useEffect } from 'react';
import { CalendarEvent } from './types';
import { useWorkspace } from '../../context/WorkspaceContext';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  Share2,
  Copy,
  Check,
  Users,
  MessageSquare,
  Sparkles,
  CheckSquare,
  Volume2,
  Clock,
  ShieldCheck,
  Maximize2
} from 'lucide-react';

interface VirtualMeetingModalProps {
  event: CalendarEvent;
  onClose: () => void;
}

export default function VirtualMeetingModal({ event, onClose }: VirtualMeetingModalProps) {
  const { addToast } = useWorkspace();
  const [isMicOn, setIsMicOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [showAiNotes, setShowAiNotes] = useState(true);
  const [copied, setCopied] = useState(false);

  // In-call timer
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsElapsed(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Simulated live transcripts
  const transcripts = [
    { sender: 'ChatVJ Co-Host', text: `Welcome to "${event.title}". Live audio transcription and real-time action items extraction are active.`, time: '00:05' },
    { sender: 'You (Alex Mercer)', text: "Let's review the fleet architecture and ensure conflict detection is seamlessly responsive.", time: '00:15' },
    { sender: 'ChatVJ Co-Host', text: 'Confirmed. All calendar models, Firestore cloud syncing, and multi-view modes have zero conflict.', time: '00:28' }
  ];

  // Simulated live action items
  const [actionItems, setActionItems] = useState([
    { id: 1, text: 'Review multi-agent task orchestration pipeline', done: true },
    { id: 2, text: 'Validate Firestore cloud persistence across sessions', done: true },
    { id: 3, text: 'Finalize meeting summary and distribute ICS invites', done: false }
  ]);

  const handleToggleAction = (id: number) => {
    setActionItems(prev =>
      prev.map(item => (item.id === id ? { ...item, done: !item.done } : item))
    );
  };

  const handleCopyLink = () => {
    const link = event.location?.startsWith('http')
      ? event.location
      : `https://meet.chatvj.ai/room-${String(event.id).slice(-6)}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    addToast({ title: 'Room Link Copied', message: link, type: 'info' });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: '#090B10',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        color: '#F8FAFC',
        fontFamily: 'var(--font-sans)'
      }}
    >
      {/* Top Meeting Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.85rem 1.5rem',
          backgroundColor: '#111420',
          borderBottom: '1px solid #1E2338'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '0.5rem',
              backgroundColor: 'rgba(124, 58, 237, 0.25)',
              color: '#A78BFA',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Video size={16} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 800, margin: 0, color: '#F8FAFC' }}>
                {event.title}
              </h3>
              <span
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  color: '#EF4444',
                  backgroundColor: 'rgba(239, 68, 68, 0.15)',
                  padding: '0.1rem 0.4rem',
                  borderRadius: '0.35rem'
                }}
              >
                <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: '#EF4444', animation: 'pulseDot 1.5s infinite' }} />
                REC • LIVE
              </span>
            </div>
            <div style={{ fontSize: '0.7rem', color: '#94A3B8' }}>
              ChatVJ Secure Virtual Meeting Room • 2 Participants
            </div>
          </div>
        </div>

        {/* Timer & Room Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.35rem 0.75rem',
              backgroundColor: '#1E2338',
              borderRadius: '0.5rem',
              fontSize: '0.8rem',
              fontWeight: 700,
              color: '#A78BFA'
            }}
          >
            <Clock size={13} />
            <span>{formatTimer(secondsElapsed)}</span>
          </div>

          <button
            onClick={handleCopyLink}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.4rem 0.75rem',
              backgroundColor: '#1E2338',
              border: '1px solid #2A314D',
              borderRadius: '0.5rem',
              color: '#F8FAFC',
              fontSize: '0.75rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            {copied ? <Check size={13} color="#10B981" /> : <Copy size={13} />}
            <span>{copied ? 'Copied' : 'Share Link'}</span>
          </button>
        </div>
      </div>

      {/* Main Stage Grid */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden', padding: '1rem', gap: '1rem' }}>
        {/* Video Tiles Stage */}
        <div
          style={{
            flex: 1,
            display: 'grid',
            gridTemplateColumns: showAiNotes ? 'repeat(2, 1fr)' : 'repeat(2, 1fr)',
            gap: '1rem',
            height: '100%'
          }}
        >
          {/* User Video Tile */}
          <div
            style={{
              backgroundColor: '#171B2B',
              borderRadius: '1.25rem',
              border: '1px solid #23293F',
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              boxShadow: '0 8px 24px rgba(0,0,0,0.4)'
            }}
          >
            {isVideoOn ? (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.75rem'
                }}
              >
                <div
                  style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '2rem',
                    fontWeight: 800,
                    color: 'white',
                    boxShadow: '0 0 24px var(--primary-glow)',
                    border: '3px solid #DDD6FE'
                  }}
                >
                  AM
                </div>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#F8FAFC' }}>
                  Alex Mercer (You)
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', color: '#64748B' }}>
                <VideoOff size={40} />
                <div style={{ marginTop: '0.5rem', fontSize: '0.8rem' }}>Camera is Turned Off</div>
              </div>
            )}

            {/* Bottom info tag */}
            <div
              style={{
                position: 'absolute',
                bottom: '12px',
                left: '12px',
                padding: '0.25rem 0.6rem',
                borderRadius: '0.4rem',
                backgroundColor: 'rgba(0,0,0,0.6)',
                backdropFilter: 'blur(8px)',
                fontSize: '0.75rem',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem'
              }}
            >
              {isMicOn ? <Mic size={12} color="#10B981" /> : <MicOff size={12} color="#EF4444" />}
              <span>Alex Mercer</span>
            </div>
          </div>

          {/* AI Co-Host Video Tile */}
          <div
            style={{
              backgroundColor: '#171B2B',
              borderRadius: '1.25rem',
              border: '1.5px solid #8B5CF6',
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              boxShadow: '0 8px 24px rgba(139, 92, 246, 0.2)'
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.75rem'
              }}
            >
              <div
                style={{
                  width: '84px',
                  height: '84px',
                  borderRadius: '1.25rem',
                  overflow: 'hidden',
                  border: '2px solid #8B5CF6',
                  boxShadow: '0 0 24px rgba(139, 92, 246, 0.4)',
                  animation: 'pulse 2s infinite ease-in-out',
                  backgroundColor: '#0F121E',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <img src="/chatvj-logo.png" alt="ChatVJ" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>

              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.925rem', fontWeight: 800, color: '#F8FAFC', display: 'flex', alignItems: 'center', gap: '0.35rem', justifyContent: 'center' }}>
                  <Sparkles size={14} color="#A78BFA" />
                  <span>ChatVJ Co-Host</span>
                </div>
                <div style={{ fontSize: '0.725rem', color: '#A78BFA', marginTop: '2px' }}>
                  Listening & Recording Live Minutes
                </div>
              </div>
            </div>

            {/* Bottom info tag */}
            <div
              style={{
                position: 'absolute',
                bottom: '12px',
                left: '12px',
                padding: '0.25rem 0.6rem',
                borderRadius: '0.4rem',
                backgroundColor: 'rgba(0,0,0,0.6)',
                backdropFilter: 'blur(8px)',
                fontSize: '0.75rem',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                color: '#A78BFA'
              }}
            >
              <Volume2 size={12} color="#10B981" />
              <span>AI Active Listening</span>
            </div>
          </div>
        </div>

        {/* AI Live Transcription & Action Items Panel */}
        {showAiNotes && (
          <div
            style={{
              width: '320px',
              backgroundColor: '#111420',
              border: '1px solid #1E2338',
              borderRadius: '1.25rem',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden'
            }}
          >
            <div
              style={{
                padding: '0.85rem 1rem',
                borderBottom: '1px solid #1E2338',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem'
              }}
            >
              <Sparkles size={15} color="#A78BFA" />
              <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#F8FAFC' }}>
                AI Live Intelligence
              </span>
            </div>

            <div style={{ flex: 1, padding: '1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* Transcription Stream */}
              <div>
                <div style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748B', marginBottom: '0.5rem' }}>
                  Live Audio Transcript
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {transcripts.map((t, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '0.5rem 0.65rem',
                        borderRadius: '0.6rem',
                        backgroundColor: '#171B2B',
                        border: '1px solid #1E2338',
                        fontSize: '0.75rem'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: '#A78BFA', fontWeight: 700, marginBottom: '0.2rem', fontSize: '0.7rem' }}>
                        <span>{t.sender}</span>
                        <span style={{ color: '#64748B' }}>{t.time}</span>
                      </div>
                      <div style={{ color: '#E2E8F0', lineHeight: 1.35 }}>
                        {t.text}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Items */}
              <div>
                <div style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748B', marginBottom: '0.5rem' }}>
                  Detected Action Items ({actionItems.filter(a => a.done).length}/{actionItems.length})
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  {actionItems.map(item => (
                    <div
                      key={item.id}
                      onClick={() => handleToggleAction(item.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.4rem 0.55rem',
                        borderRadius: '0.5rem',
                        backgroundColor: '#171B2B',
                        border: '1px solid #1E2338',
                        cursor: 'pointer',
                        fontSize: '0.725rem'
                      }}
                    >
                      <div
                        style={{
                          width: '14px',
                          height: '14px',
                          borderRadius: '0.3rem',
                          border: item.done ? 'none' : '1.5px solid #64748B',
                          backgroundColor: item.done ? '#10B981' : 'transparent',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        {item.done && <Check size={10} color="white" strokeWidth={3} />}
                      </div>
                      <span style={{ color: item.done ? '#94A3B8' : '#F8FAFC', textDecoration: item.done ? 'line-through' : 'none' }}>
                        {item.text}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Control Bar Footer */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '1rem',
          padding: '1rem',
          backgroundColor: '#111420',
          borderTop: '1px solid #1E2338'
        }}
      >
        {/* Mic Toggle */}
        <button
          onClick={() => setIsMicOn(!isMicOn)}
          style={{
            width: '46px',
            height: '46px',
            borderRadius: '50%',
            backgroundColor: isMicOn ? '#1E2338' : '#EF4444',
            border: 'none',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.15s ease'
          }}
          title={isMicOn ? 'Mute Microphone' : 'Unmute Microphone'}
        >
          {isMicOn ? <Mic size={20} /> : <MicOff size={20} />}
        </button>

        {/* Video Toggle */}
        <button
          onClick={() => setIsVideoOn(!isVideoOn)}
          style={{
            width: '46px',
            height: '46px',
            borderRadius: '50%',
            backgroundColor: isVideoOn ? '#1E2338' : '#EF4444',
            border: 'none',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.15s ease'
          }}
          title={isVideoOn ? 'Turn Off Camera' : 'Turn On Camera'}
        >
          {isVideoOn ? <Video size={20} /> : <VideoOff size={20} />}
        </button>

        {/* AI Notes Panel Toggle */}
        <button
          onClick={() => setShowAiNotes(!showAiNotes)}
          style={{
            width: '46px',
            height: '46px',
            borderRadius: '50%',
            backgroundColor: showAiNotes ? '#8B5CF6' : '#1E2338',
            border: 'none',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.15s ease'
          }}
          title="Toggle AI Transcript & Notes Panel"
        >
          <Sparkles size={20} />
        </button>

        {/* Leave / End Call Button */}
        <button
          onClick={onClose}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0 1.5rem',
            height: '46px',
            borderRadius: '2rem',
            backgroundColor: '#EF4444',
            border: 'none',
            color: 'white',
            fontSize: '0.875rem',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(239, 68, 68, 0.35)',
            transition: 'all 0.15s ease'
          }}
        >
          <PhoneOff size={18} />
          <span>Leave Room</span>
        </button>
      </div>
    </div>
  );
}
