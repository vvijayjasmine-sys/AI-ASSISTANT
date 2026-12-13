import React, { useState, useEffect } from 'react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useAuth } from '../../context/AuthContext';
import { X, Save, LogOut, CheckSquare, MessageSquare, Clock } from 'lucide-react';

export default function UserProfileModal() {
  const { isProfileOpen, closeProfile, addToast } = useWorkspace();
  const { user, updateProfile, logout } = useAuth();

  const [name, setName] = useState(user?.name || 'Alex Mercer');
  const [bio, setBio] = useState(user?.bio || 'AI SaaS Architect & Productivity Enthusiast');

  useEffect(() => {
    if (user) {
      setName(user.name || 'Alex Mercer');
      setBio(user.bio || 'AI SaaS Architect & Productivity Enthusiast');
    }
  }, [user, isProfileOpen]);

  if (!isProfileOpen) return null;

  const handleSave = async () => {
    await updateProfile({ name, bio });
    addToast({ title: 'Profile Updated', type: 'success' });
    closeProfile();
  };

  const handleLogout = () => {
    logout();
    addToast({ title: 'Logged Out', message: 'You have been signed out successfully.', type: 'info' });
    closeProfile();
  };

  const avatarSrc = user?.avatar || '/chatvj-avatar.png';

  return (
    <div className="modal-overlay" onClick={closeProfile}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '500px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-light)' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>User Profile & Account</h3>
          <button onClick={closeProfile} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-dim)' }}>
            <X size={18} />
          </button>
        </div>

        {/* Profile Card Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '1.5rem', padding: '1rem', backgroundColor: 'var(--bg-subtle)', borderRadius: '1rem' }}>
          <img
            src={avatarSrc}
            alt={name}
            style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', border: '2.5px solid var(--primary)' }}
          />
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--text-main)' }}>{name}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{user?.email || 'member@chatvj.ai'}</div>
          </div>
        </div>

        {/* Telemetry Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <div style={{ textAlign: 'center', padding: '0.75rem', backgroundColor: 'var(--bg-subtle)', borderRadius: '0.75rem' }}>
            <MessageSquare size={16} color="var(--primary)" style={{ margin: '0 auto 0.25rem' }} />
            <div style={{ fontWeight: 800, fontSize: '1rem' }}>142</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>AI Chats</div>
          </div>
          <div style={{ textAlign: 'center', padding: '0.75rem', backgroundColor: 'var(--bg-subtle)', borderRadius: '0.75rem' }}>
            <CheckSquare size={16} color="var(--success)" style={{ margin: '0 auto 0.25rem' }} />
            <div style={{ fontWeight: 800, fontSize: '1rem' }}>38</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>Tasks Done</div>
          </div>
          <div style={{ textAlign: 'center', padding: '0.75rem', backgroundColor: 'var(--bg-subtle)', borderRadius: '0.75rem' }}>
            <Clock size={16} color="#06B6D4" style={{ margin: '0 auto 0.25rem' }} />
            <div style={{ fontWeight: 800, fontSize: '1rem' }}>24.5h</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>Deep Focus</div>
          </div>
        </div>

        {/* Edit Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem' }}>Full Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              style={{
                width: '100%',
                padding: '0.65rem 0.875rem',
                borderRadius: '0.65rem',
                border: '1px solid var(--border-light)',
                backgroundColor: 'var(--bg-subtle)',
                color: 'var(--text-main)',
                fontSize: '0.85rem'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem' }}>Bio / Role</label>
            <textarea
              rows={2}
              value={bio}
              onChange={e => setBio(e.target.value)}
              style={{
                width: '100%',
                padding: '0.65rem 0.875rem',
                borderRadius: '0.65rem',
                border: '1px solid var(--border-light)',
                backgroundColor: 'var(--bg-subtle)',
                color: 'var(--text-main)',
                fontSize: '0.85rem'
              }}
            />
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-light)' }}>
            <button
              onClick={handleLogout}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.5rem 0.875rem',
                background: 'none',
                border: '1px solid var(--border-light)',
                borderRadius: '0.65rem',
                color: 'var(--danger)',
                cursor: 'pointer',
                fontSize: '0.85rem'
              }}
            >
              <LogOut size={14} /> Logout
            </button>

            <button
              onClick={handleSave}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.6rem 1.25rem',
                backgroundColor: 'var(--primary)',
                color: 'white',
                border: 'none',
                borderRadius: '0.65rem',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 4px 10px var(--primary-glow)'
              }}
            >
              <Save size={15} /> Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
