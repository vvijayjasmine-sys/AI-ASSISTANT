import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import confetti from 'canvas-confetti';
import {
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Sun,
  Moon,
  X,
  Sparkles,
  ShieldCheck
} from 'lucide-react';

export default function AuthView() {
  const { login, register, loginWithGoogle } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();

  const [mode, setMode] = useState<'login' | 'register'>('login');

  // Login form state
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Register form state
  const [regName, setRegName] = useState('');
  const [regIdentifier, setRegIdentifier] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Loading & error states
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successPopup, setSuccessPopup] = useState<string | null>(null);
  const [shakeError, setShakeError] = useState(false);

  const isDark = resolvedTheme === 'dark';

  // Trigger confetti celebration on successful registration
  const fireConfetti = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch {
      // Safe fallback
    }
  };

  const mapFirebaseError = (err: any): string => {
    const code = err?.code || '';
    const msg = err?.message || '';

    if (code === 'auth/email-already-in-use') {
      return 'This email or account is already registered. Please sign in instead.';
    }
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      return 'Incorrect email/username or password. Please verify your credentials.';
    }
    if (code === 'auth/weak-password') {
      return 'Password should be at least 6 characters for strong security.';
    }
    if (code === 'auth/invalid-email') {
      return 'Please provide a valid email address.';
    }
    if (code === 'auth/configuration-not-found') {
      return 'Google Sign-In needs a Project Support Email. In Firebase Console, click Authentication -> Sign-in method -> Google, select your email in "Project support email", and save.';
    }
    if (code === 'auth/unauthorized-domain') {
      return 'This domain (localhost) is not yet added in your Firebase Console. Go to Firebase Console -> Authentication -> Settings -> Authorized Domains and ensure localhost is listed.';
    }
    if (code === 'auth/operation-not-allowed') {
      return 'Google Sign-In is not enabled yet in your Firebase project. Please enable Google under Authentication -> Sign-in method.';
    }
    if (code === 'auth/popup-blocked') {
      return 'Pop-up window was blocked by your browser. Please allow pop-ups for this site or retry.';
    }
    if (code === 'auth/popup-closed-by-user') {
      return 'Google sign-in was cancelled.';
    }
    if (code === 'auth/network-request-failed') {
      return 'Network connection issue. Please check your internet connection.';
    }
    return msg || 'An error occurred during authentication. Please try again.';
  };

  const triggerError = (msg: string) => {
    setError(msg);
    setShakeError(true);
    setTimeout(() => setShakeError(false), 600);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginIdentifier.trim() || !loginPassword.trim()) {
      triggerError('Please enter your email or username and password.');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      await login(loginIdentifier.trim(), loginPassword.trim());
    } catch (err: any) {
      triggerError(mapFirebaseError(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regIdentifier.trim() || !regPassword.trim()) {
      triggerError('Please fill in all required fields.');
      return;
    }

    if (regPassword.length < 6) {
      triggerError('Password must be at least 6 characters.');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const createdUsernameOrEmail = regIdentifier.trim();
      await register({
        name: regName.trim(),
        username: createdUsernameOrEmail,
        email: createdUsernameOrEmail.includes('@') ? createdUsernameOrEmail : undefined,
        password: regPassword.trim(),
        avatar: '/chatvj-avatar.png'
      });

      // Fire celebratory confetti
      fireConfetti();

      setSuccessPopup(`Account created and connected to Firebase Cloud for ${regName.trim()}!`);
    } catch (err: any) {
      triggerError(mapFirebaseError(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setIsGoogleLoading(true);
      setError(null);
      await loginWithGoogle();
      fireConfetti();
    } catch (err: any) {
      triggerError(mapFirebaseError(err));
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100vw',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: isDark ? '#08090D' : '#F3F5FA',
        position: 'relative',
        padding: '1.5rem',
        overflow: 'hidden',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
      }}
    >
      {/* Toast Notification */}
      {successPopup && (
        <div
          style={{
            position: 'fixed',
            top: '2rem',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.85rem 1.4rem',
            borderRadius: '1rem',
            backgroundColor: isDark ? 'rgba(16, 185, 129, 0.18)' : '#ECFDF5',
            border: '1px solid #10B981',
            boxShadow: '0 12px 30px rgba(16, 185, 129, 0.25)',
            backdropFilter: 'blur(16px)',
            color: isDark ? '#34D399' : '#065F46',
            fontSize: '0.875rem',
            fontWeight: 600,
            zIndex: 100,
            animation: 'fadeIn 0.3s ease-out'
          }}
        >
          <div
            style={{
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              backgroundColor: '#10B981',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF'
            }}
          >
            <CheckCircle2 size={16} />
          </div>
          <div>
            <div style={{ fontWeight: 700 }}>Firebase Cloud Connected!</div>
            <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>{successPopup}</div>
          </div>
          <button
            onClick={() => setSuccessPopup(null)}
            style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', marginLeft: '0.5rem' }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Dynamic Animated AI Neural Beams / Ambient Orbs */}
      <div
        style={{
          position: 'absolute',
          top: '-12%',
          left: '22%',
          width: '650px',
          height: '650px',
          borderRadius: '50%',
          background: isDark
            ? 'radial-gradient(circle, rgba(124, 58, 237, 0.28) 0%, rgba(99, 102, 241, 0.12) 45%, transparent 70%)'
            : 'radial-gradient(circle, rgba(124, 58, 237, 0.24) 0%, rgba(99, 102, 241, 0.12) 45%, rgba(236, 72, 153, 0.06) 65%, transparent 80%)',
          filter: isDark ? 'blur(100px)' : 'blur(85px)',
          pointerEvents: 'none',
          animation: 'pulse 8s infinite alternate ease-in-out'
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '-12%',
          right: '20%',
          width: '620px',
          height: '620px',
          borderRadius: '50%',
          background: isDark
            ? 'radial-gradient(circle, rgba(6, 182, 212, 0.22) 0%, rgba(139, 92, 246, 0.1) 45%, transparent 70%)'
            : 'radial-gradient(circle, rgba(6, 182, 212, 0.22) 0%, rgba(139, 92, 246, 0.12) 45%, transparent 75%)',
          filter: isDark ? 'blur(110px)' : 'blur(90px)',
          pointerEvents: 'none',
          animation: 'pulse 10s infinite alternate-reverse ease-in-out'
        }}
      />

      {/* Cybernetic AI Grid Overlay */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: isDark
            ? 'linear-gradient(to right, rgba(255, 255, 255, 0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.035) 1px, transparent 1px)'
            : 'linear-gradient(to right, rgba(99, 102, 241, 0.09) 1px, transparent 1px), linear-gradient(to bottom, rgba(99, 102, 241, 0.09) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
          maskImage: 'radial-gradient(ellipse at center, black 45%, transparent 85%)',
          WebkitMaskImage: 'radial-gradient(ellipse at center, black 45%, transparent 85%)',
          pointerEvents: 'none'
        }}
      />

      {/* Top Right Theme Switcher */}
      <button
        onClick={toggleTheme}
        title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        aria-label="Toggle Theme"
        style={{
          position: 'absolute',
          top: '1.5rem',
          right: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '38px',
          height: '38px',
          borderRadius: '50%',
          border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(124, 58, 237, 0.25)',
          backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(255, 255, 255, 0.95)',
          color: isDark ? '#F59E0B' : '#7C3AED',
          cursor: 'pointer',
          zIndex: 10,
          boxShadow: isDark ? '0 4px 12px rgba(0, 0, 0, 0.3)' : '0 2px 8px rgba(124, 58, 237, 0.12)'
        }}
      >
        {isDark ? <Sun size={17} /> : <Moon size={17} />}
      </button>

      {/* Glassmorphic Auth Card */}
      <div
        style={{
          width: '100%',
          maxWidth: '430px',
          backgroundColor: isDark ? 'rgba(17, 20, 31, 0.88)' : 'rgba(255, 255, 255, 0.92)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          borderRadius: '1.25rem',
          border: isDark ? '1px solid rgba(255, 255, 255, 0.09)' : '1px solid rgba(124, 58, 237, 0.15)',
          padding: '2.25rem 2rem',
          boxShadow: isDark
            ? '0 24px 60px rgba(0, 0, 0, 0.6), 0 0 40px rgba(124, 58, 237, 0.15)'
            : '0 20px 50px rgba(124, 58, 237, 0.12), 0 1px 3px rgba(0, 0, 0, 0.05)',
          position: 'relative',
          zIndex: 5,
          transform: shakeError ? 'translateX(-8px)' : 'none',
          transition: 'transform 0.1s ease-in-out'
        }}
      >
        {/* Glowing Top Accent Line */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: '15%',
            right: '15%',
            height: '2px',
            background: error
              ? 'linear-gradient(90deg, transparent 0%, #EF4444 50%, transparent 100%)'
              : 'linear-gradient(90deg, transparent 0%, #06B6D4 50%, transparent 100%)',
            borderRadius: '2px'
          }}
        />

        {/* Brand Icon & Heading */}
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '58px',
              height: '58px',
              borderRadius: '1.1rem',
              overflow: 'hidden',
              border: '1.5px solid rgba(6, 182, 212, 0.5)',
              boxShadow: '0 0 24px rgba(6, 182, 212, 0.4), 0 8px 24px rgba(0, 0, 0, 0.4)',
              marginBottom: '1rem',
              position: 'relative',
              background: '#090D16'
            }}
          >
            <img
              src="/chatvj-logo.png"
              alt="ChatVJ Logo"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>

          <h1
            style={{
              fontSize: '1.45rem',
              fontWeight: 800,
              color: isDark ? '#F8FAFC' : '#0F172A',
              letterSpacing: '-0.03em',
              marginBottom: '0.35rem'
            }}
          >
            {mode === 'login' ? 'Sign in to ChatVJ' : 'Create your account'}
          </h1>

          <p
            style={{
              fontSize: '0.85rem',
              color: isDark ? '#94A3B8' : '#64748B',
              lineHeight: 1.4
            }}
          >
            {mode === 'login'
              ? 'Welcome back! Synchronized with Firebase Cloud.'
              : 'Sign up to sync your tasks, meetings & chats in realtime.'}
          </p>
        </div>

        {/* Segmented Tab Switcher */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : '#F1F5F9',
            padding: '0.25rem',
            borderRadius: '0.65rem',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.06)' : '1px solid #E2E8F0',
            marginBottom: '1.25rem'
          }}
        >
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            style={{
              padding: '0.55rem 0',
              border: 'none',
              borderRadius: '0.5rem',
              backgroundColor: mode === 'login' ? (isDark ? '#1E2338' : '#FFFFFF') : 'transparent',
              color: mode === 'login' ? (isDark ? '#FFFFFF' : '#0F172A') : (isDark ? '#64748B' : '#64748B'),
              fontWeight: mode === 'login' ? 600 : 500,
              fontSize: '0.825rem',
              cursor: 'pointer',
              boxShadow: mode === 'login' ? (isDark ? '0 2px 8px rgba(0,0,0,0.4)' : '0 1px 4px rgba(0,0,0,0.08)') : 'none',
              transition: 'all 0.15s ease'
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            style={{
              padding: '0.55rem 0',
              border: 'none',
              borderRadius: '0.5rem',
              backgroundColor: mode === 'register' ? (isDark ? '#1E2338' : '#FFFFFF') : 'transparent',
              color: mode === 'register' ? (isDark ? '#FFFFFF' : '#0F172A') : (isDark ? '#64748B' : '#64748B'),
              fontWeight: mode === 'register' ? 600 : 500,
              fontSize: '0.825rem',
              cursor: 'pointer',
              boxShadow: mode === 'register' ? (isDark ? '0 2px 8px rgba(0,0,0,0.4)' : '0 1px 4px rgba(0,0,0,0.08)') : 'none',
              transition: 'all 0.15s ease'
            }}
          >
            Create Account
          </button>
        </div>

        {/* Google One-Click Sign In */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isGoogleLoading || isLoading}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.75rem',
            padding: '0.72rem 1rem',
            borderRadius: '0.65rem',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.15)' : '1px solid #CBD5E1',
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : '#FFFFFF',
            color: isDark ? '#F8FAFC' : '#0F172A',
            fontSize: '0.875rem',
            fontWeight: 600,
            cursor: isGoogleLoading || isLoading ? 'not-allowed' : 'pointer',
            marginBottom: '1rem',
            boxShadow: isDark ? '0 2px 8px rgba(0,0,0,0.35)' : '0 1px 4px rgba(0,0,0,0.08)',
            transition: 'all 0.15s ease',
            opacity: isGoogleLoading ? 0.75 : 1
          }}
        >
          {isGoogleLoading ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div
                style={{
                  width: '16px',
                  height: '16px',
                  border: '2px solid rgba(255, 255, 255, 0.3)',
                  borderTopColor: '#4285F4',
                  borderRadius: '50%',
                  animation: 'spin 0.8s linear infinite'
                }}
              />
              <span>Connecting Google Account...</span>
            </div>
          ) : (
            <>
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98Z"
                />
              </svg>
              <span>Continue with Google</span>
            </>
          )}
        </button>

        {/* Divider */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            margin: '0.75rem 0 1.1rem',
            color: isDark ? '#475569' : '#94A3B8',
            fontSize: '0.75rem'
          }}
        >
          <div style={{ flex: 1, height: '1px', backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : '#E2E8F0' }} />
          <span>or continue with email</span>
          <div style={{ flex: 1, height: '1px', backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : '#E2E8F0' }} />
        </div>

        {/* Error Popup Alert */}
        {error && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.5rem',
              padding: '0.75rem 0.95rem',
              borderRadius: '0.65rem',
              backgroundColor: isDark ? 'rgba(239, 68, 68, 0.15)' : '#FEF2F2',
              border: '1px solid #EF4444',
              color: isDark ? '#FCA5A5' : '#B91C1C',
              fontSize: '0.825rem',
              fontWeight: 500,
              marginBottom: '1.25rem',
              boxShadow: '0 4px 12px rgba(239, 68, 68, 0.15)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertCircle size={16} color="#EF4444" style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
            <button
              onClick={() => setError(null)}
              style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', display: 'flex' }}
            >
              <X size={14} />
            </button>
          </div>
        )}

        {/* SIGN IN FORM */}
        {mode === 'login' ? (
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.775rem',
                  fontWeight: 500,
                  marginBottom: '0.35rem',
                  color: isDark ? '#CBD5E1' : '#334155'
                }}
              >
                Email or Username
              </label>
              <input
                type="text"
                required
                placeholder="name@company.com or username"
                value={loginIdentifier}
                onChange={e => setLoginIdentifier(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.68rem 0.85rem',
                  borderRadius: '0.55rem',
                  border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #CBD5E1',
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#FFFFFF',
                  color: isDark ? '#F8FAFC' : '#0F172A',
                  fontSize: '0.85rem',
                  outline: 'none',
                  boxShadow: isDark ? 'none' : '0 1px 2px rgba(0, 0, 0, 0.03)'
                }}
              />
            </div>

            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.775rem',
                  fontWeight: 500,
                  marginBottom: '0.35rem',
                  color: isDark ? '#CBD5E1' : '#334155'
                }}
              >
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showLoginPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={e => setLoginPassword(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.68rem 2.4rem 0.68rem 0.85rem',
                    borderRadius: '0.55rem',
                    border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #CBD5E1',
                    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#FFFFFF',
                    color: isDark ? '#F8FAFC' : '#0F172A',
                    fontSize: '0.85rem',
                    outline: 'none',
                    boxShadow: isDark ? 'none' : '0 1px 2px rgba(0, 0, 0, 0.03)'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword(!showLoginPassword)}
                  style={{
                    position: 'absolute',
                    right: '0.75rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: isDark ? '#64748B' : '#94A3B8',
                    display: 'flex',
                    alignItems: 'center'
                  }}
                >
                  {showLoginPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              style={{
                marginTop: '0.4rem',
                padding: '0.75rem',
                borderRadius: '0.55rem',
                border: '1px solid rgba(6, 182, 212, 0.4)',
                background: 'linear-gradient(135deg, #06B6D4 0%, #3B82F6 100%)',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '0.875rem',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                boxShadow: '0 4px 16px rgba(6, 182, 212, 0.35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.45rem',
                opacity: isLoading ? 0.7 : 1,
                transition: 'all 0.15s ease'
              }}
            >
              {isLoading ? 'Signing in with Firebase...' : 'Sign in to workspace'}
              {!isLoading && <ArrowRight size={15} />}
            </button>
          </form>
        ) : (
          /* CREATE ACCOUNT FORM */
          <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.775rem',
                  fontWeight: 500,
                  marginBottom: '0.35rem',
                  color: isDark ? '#CBD5E1' : '#334155'
                }}
              >
                Full Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Alex Mercer"
                value={regName}
                onChange={e => setRegName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.68rem 0.85rem',
                  borderRadius: '0.55rem',
                  border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #CBD5E1',
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#FFFFFF',
                  color: isDark ? '#F8FAFC' : '#0F172A',
                  fontSize: '0.85rem',
                  outline: 'none',
                  boxShadow: isDark ? 'none' : '0 1px 2px rgba(0, 0, 0, 0.03)'
                }}
              />
            </div>

            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.775rem',
                  fontWeight: 500,
                  marginBottom: '0.35rem',
                  color: isDark ? '#CBD5E1' : '#334155'
                }}
              >
                Email or Username
              </label>
              <input
                type="text"
                required
                placeholder="name@company.com or username"
                value={regIdentifier}
                onChange={e => setRegIdentifier(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.68rem 0.85rem',
                  borderRadius: '0.55rem',
                  border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #CBD5E1',
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#FFFFFF',
                  color: isDark ? '#F8FAFC' : '#0F172A',
                  fontSize: '0.85rem',
                  outline: 'none',
                  boxShadow: isDark ? 'none' : '0 1px 2px rgba(0, 0, 0, 0.03)'
                }}
              />
            </div>

            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.775rem',
                  fontWeight: 500,
                  marginBottom: '0.35rem',
                  color: isDark ? '#CBD5E1' : '#334155'
                }}
              >
                Password (min 6 characters)
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showRegPassword ? 'text' : 'password'}
                  required
                  placeholder="Create a secure password"
                  value={regPassword}
                  onChange={e => setRegPassword(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.68rem 2.4rem 0.68rem 0.85rem',
                    borderRadius: '0.55rem',
                    border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #CBD5E1',
                    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#FFFFFF',
                    color: isDark ? '#F8FAFC' : '#0F172A',
                    fontSize: '0.85rem',
                    outline: 'none',
                    boxShadow: isDark ? 'none' : '0 1px 2px rgba(0, 0, 0, 0.03)'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowRegPassword(!showRegPassword)}
                  style={{
                    position: 'absolute',
                    right: '0.75rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: isDark ? '#64748B' : '#94A3B8',
                    display: 'flex',
                    alignItems: 'center'
                  }}
                >
                  {showRegPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              style={{
                marginTop: '0.4rem',
                padding: '0.75rem',
                borderRadius: '0.55rem',
                border: '1px solid rgba(6, 182, 212, 0.4)',
                background: 'linear-gradient(135deg, #06B6D4 0%, #3B82F6 100%)',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '0.875rem',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                boxShadow: '0 4px 16px rgba(6, 182, 212, 0.35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.45rem',
                opacity: isLoading ? 0.7 : 1,
                transition: 'all 0.15s ease'
              }}
            >
              {isLoading ? 'Creating Firebase Account...' : 'Create Account in Firebase'}
              {!isLoading && <ArrowRight size={15} />}
            </button>
          </form>
        )}

        {/* Footer */}
        <div
          style={{
            textAlign: 'center',
            marginTop: '1.25rem',
            paddingTop: '1rem',
            borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.06)' : '1px solid #F1F5F9',
            fontSize: '0.725rem',
            color: isDark ? '#475569' : '#94A3B8',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.35rem'
          }}
        >
          <ShieldCheck size={14} color="#10B981" />
          <span>Protected by Firebase Realtime Cloud & Google Gemini AI</span>
        </div>
      </div>
    </div>
  );
}
