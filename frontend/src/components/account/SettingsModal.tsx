import React, { useState } from 'react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useTheme } from '../../context/ThemeContext';
import { useChat } from '../../context/ChatContext';
import {
  Settings,
  Palette,
  Sparkles,
  Bell,
  Shield,
  X,
  Save,
  Download,
  Trash2
} from 'lucide-react';

type Tab = 'general' | 'appearance' | 'ai' | 'notifications' | 'privacy';

export default function SettingsModal() {
  const { isSettingsOpen, closeSettings, addToast } = useWorkspace();
  const { theme, setTheme } = useTheme();
  const { selectedModel, setSelectedModel, selectedAgent, setSelectedAgent } = useChat();

  const [activeTab, setActiveTab] = useState<Tab>('general');

  // Form states
  const [language, setLanguage] = useState('English');
  const [timezone, setTimezone] = useState('Auto-Detect (Local)');
  const [responseStyle, setResponseStyle] = useState('Balanced');
  const [temperature, setTemperature] = useState(0.7);
  const [enableMemory, setEnableMemory] = useState(true);
  const [enableAutoRouting, setEnableAutoRouting] = useState(true);
  const [notifTasks, setNotifTasks] = useState(true);
  const [notifCalendar, setNotifCalendar] = useState(true);
  const [notifAI, setNotifAI] = useState(true);

  if (!isSettingsOpen) return null;

  const handleSave = () => {
    addToast({ title: 'Settings Saved', message: 'Preferences updated successfully.', type: 'success' });
    closeSettings();
  };

  const handleExportData = () => {
    const data = {
      workspace: 'ChatVJ',
      export_date: new Date().toISOString(),
      settings: { language, timezone, theme, responseStyle, selectedModel }
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ChatVJ_Workspace_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();

    addToast({ title: 'Workspace Exported', type: 'success' });
  };

  return (
    <div className="modal-overlay" onClick={closeSettings}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '640px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-light)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Settings size={18} color="var(--primary)" />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Workspace Settings</h3>
          </div>
          <button onClick={closeSettings} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            <X size={18} />
          </button>
        </div>

        {/* Tab Navigation */}
        <div style={{ display: 'flex', gap: '0.35rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem', overflowX: 'auto' }}>
          {[
            { id: 'general', label: 'General', icon: <Settings size={15} /> },
            { id: 'appearance', label: 'Appearance', icon: <Palette size={15} /> },
            { id: 'ai', label: 'AI Engine', icon: <Sparkles size={15} /> },
            { id: 'notifications', label: 'Alerts', icon: <Bell size={15} /> },
            { id: 'privacy', label: 'Privacy & Data', icon: <Shield size={15} /> }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as Tab)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.4rem 0.75rem',
                borderRadius: '0.5rem',
                border: 'none',
                backgroundColor: activeTab === t.id ? 'var(--primary-light)' : 'transparent',
                color: activeTab === t.id ? 'var(--primary)' : 'var(--text-muted)',
                fontWeight: 600,
                fontSize: '0.8rem',
                cursor: 'pointer'
              }}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* Tab 1: General */}
        {activeTab === 'general' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem' }}>Language</label>
              <select
                value={language}
                onChange={e => setLanguage(e.target.value)}
                style={{ width: '100%', padding: '0.65rem', borderRadius: '0.65rem', border: '1px solid var(--border-light)', backgroundColor: 'var(--bg-subtle)', color: 'var(--text-main)', fontSize: '0.85rem' }}
              >
                <option value="English">English (US)</option>
                <option value="French">Français</option>
                <option value="Spanish">Español</option>
                <option value="German">Deutsch</option>
                <option value="Japanese">日本語</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem' }}>Time Zone</label>
              <select
                value={timezone}
                onChange={e => setTimezone(e.target.value)}
                style={{ width: '100%', padding: '0.65rem', borderRadius: '0.65rem', border: '1px solid var(--border-light)', backgroundColor: 'var(--bg-subtle)', color: 'var(--text-main)', fontSize: '0.85rem' }}
              >
                <option value="Auto-Detect (Local)">Auto-Detect (Local System)</option>
                <option value="UTC">UTC (Coordinated Universal Time)</option>
                <option value="America/New_York">Eastern Time (US & Canada)</option>
                <option value="America/Los_Angeles">Pacific Time (US & Canada)</option>
                <option value="Asia/Kolkata">India Standard Time (IST)</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem' }}>Default Agent</label>
              <select
                value={selectedAgent}
                onChange={e => setSelectedAgent(e.target.value)}
                style={{ width: '100%', padding: '0.65rem', borderRadius: '0.65rem', border: '1px solid var(--border-light)', backgroundColor: 'var(--bg-subtle)', color: 'var(--text-main)', fontSize: '0.85rem' }}
              >
                <option value="orchestrator">Orchestrator (Auto-Routing)</option>
                <option value="scheduler">Scheduler (Calendar First)</option>
                <option value="researcher">Researcher (Web & Citations)</option>
                <option value="summarizer">Summarizer (Doc & PDF)</option>
              </select>
            </div>
          </div>
        )}

        {/* Tab 2: Appearance */}
        {activeTab === 'appearance' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.5rem' }}>Color Theme</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
                {[
                  { id: 'light', label: '☀️ Light Mode' },
                  { id: 'dark', label: '🌙 Dark Mode' },
                  { id: 'system', label: '💻 System Auto' }
                ].map(th => (
                  <button
                    key={th.id}
                    onClick={() => setTheme(th.id as any)}
                    style={{
                      padding: '0.75rem',
                      borderRadius: '0.75rem',
                      border: `1.5px solid ${theme === th.id ? 'var(--primary)' : 'var(--border-light)'}`,
                      backgroundColor: theme === th.id ? 'var(--primary-light)' : 'var(--bg-subtle)',
                      color: theme === th.id ? 'var(--primary)' : 'var(--text-main)',
                      fontWeight: 600,
                      fontSize: '0.85rem',
                      cursor: 'pointer'
                    }}
                  >
                    {th.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: AI Settings */}
        {activeTab === 'ai' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem' }}>Response Style</label>
              <select
                value={responseStyle}
                onChange={e => setResponseStyle(e.target.value)}
                style={{ width: '100%', padding: '0.65rem', borderRadius: '0.65rem', border: '1px solid var(--border-light)', backgroundColor: 'var(--bg-subtle)', color: 'var(--text-main)', fontSize: '0.85rem' }}
              >
                <option value="Concise">Concise & Direct (Bullet points)</option>
                <option value="Balanced">Balanced (Detailed & Structured)</option>
                <option value="Creative">Creative & Comprehensive (Deep reasoning)</option>
              </select>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                <span>Creativity (Temperature)</span>
                <span>{temperature}</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="1.0"
                step="0.1"
                value={temperature}
                onChange={e => setTemperature(parseFloat(e.target.value))}
                style={{ width: '100%' }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem', backgroundColor: 'var(--bg-subtle)', borderRadius: '0.65rem' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>Inject Personal AI Memory</div>
                <div style={{ fontSize: '0.725rem', color: 'var(--text-dim)' }}>Use saved context in system instructions</div>
              </div>
              <input type="checkbox" checked={enableMemory} onChange={e => setEnableMemory(e.target.checked)} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem', backgroundColor: 'var(--bg-subtle)', borderRadius: '0.65rem' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>Auto Agent Routing</div>
                <div style={{ fontSize: '0.725rem', color: 'var(--text-dim)' }}>Orchestrator automatically selects best agent</div>
              </div>
              <input type="checkbox" checked={enableAutoRouting} onChange={e => setEnableAutoRouting(e.target.checked)} />
            </div>
          </div>
        )}

        {/* Tab 4: Notifications */}
        {activeTab === 'notifications' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem', backgroundColor: 'var(--bg-subtle)', borderRadius: '0.65rem' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>Task Due Reminders</div>
                <div style={{ fontSize: '0.725rem', color: 'var(--text-dim)' }}>Alert 1 hour before scheduled deadline</div>
              </div>
              <input type="checkbox" checked={notifTasks} onChange={e => setNotifTasks(e.target.checked)} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem', backgroundColor: 'var(--bg-subtle)', borderRadius: '0.65rem' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>Calendar Meeting Alerts</div>
                <div style={{ fontSize: '0.725rem', color: 'var(--text-dim)' }}>Alert 15 minutes before scheduled meetings</div>
              </div>
              <input type="checkbox" checked={notifCalendar} onChange={e => setNotifCalendar(e.target.checked)} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem', backgroundColor: 'var(--bg-subtle)', borderRadius: '0.65rem' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>AI Task Completion Notifications</div>
                <div style={{ fontSize: '0.725rem', color: 'var(--text-dim)' }}>Alert when research or doc parsing completes</div>
              </div>
              <input type="checkbox" checked={notifAI} onChange={e => setNotifAI(e.target.checked)} />
            </div>
          </div>
        )}

        {/* Tab 5: Privacy & Data */}
        {activeTab === 'privacy' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Manage your local workspace data, conversation history, and export preferences.
            </p>

            <button
              onClick={handleExportData}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                padding: '0.75rem',
                borderRadius: '0.65rem',
                border: '1px solid var(--border-light)',
                backgroundColor: 'var(--bg-subtle)',
                color: 'var(--text-main)',
                fontWeight: 600,
                fontSize: '0.85rem',
                cursor: 'pointer'
              }}
            >
              <Download size={16} />
              <span>Export All Workspace Data (JSON)</span>
            </button>
          </div>
        )}

        {/* Footer */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-light)' }}>
          <button
            onClick={closeSettings}
            style={{ padding: '0.5rem 1rem', borderRadius: '0.65rem', border: '1px solid var(--border-light)', backgroundColor: 'transparent', cursor: 'pointer' }}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            style={{
              padding: '0.5rem 1.25rem',
              borderRadius: '0.65rem',
              border: 'none',
              backgroundColor: 'var(--primary)',
              color: 'white',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 4px 10px var(--primary-glow)'
            }}
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}
