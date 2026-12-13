import React, { createContext, useContext, useState, useEffect } from 'react';

export type WorkspaceTab =
  | 'dashboard'
  | 'chat'
  | 'conversations'
  | 'tasks'
  | 'calendar'
  | 'documents'
  | 'research'
  | 'tools'
  | 'agents'
  | 'coding'
  | 'memory'
  | 'activity'
  | 'game';

export interface Toast {
  id: string;
  title: string;
  message?: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

interface WorkspaceContextType {
  activeTab: WorkspaceTab;
  setActiveTab: (tab: WorkspaceTab) => void;
  isSearchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;
  isSettingsOpen: boolean;
  openSettings: () => void;
  closeSettings: () => void;
  isProfileOpen: boolean;
  openProfile: () => void;
  closeProfile: () => void;
  isHelpOpen: boolean;
  openHelp: () => void;
  closeHelp: () => void;
  isAgentGuideOpen: boolean;
  openAgentGuide: () => void;
  closeAgentGuide: () => void;
  isRAGGuideOpen: boolean;
  openRAGGuide: () => void;
  closeRAGGuide: () => void;
  isMobileNavOpen: boolean;
  toggleMobileNav: () => void;
  isSidebarCollapsed: boolean;
  toggleSidebar: () => void;
  setIsSidebarCollapsed: (v: boolean) => void;
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('dashboard');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isAgentGuideOpen, setIsAgentGuideOpen] = useState(false);
  const [isRAGGuideOpen, setIsRAGGuideOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Global Keyboard Shortcuts (Ctrl+K for search, Ctrl+/ for help, Esc to close modals)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault();
        setIsHelpOpen(prev => !prev);
      }
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
        setIsSettingsOpen(false);
        setIsProfileOpen(false);
        setIsHelpOpen(false);
        setIsAgentGuideOpen(false);
        setIsRAGGuideOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const addToast = (toast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  return (
    <WorkspaceContext.Provider
      value={{
        activeTab,
        setActiveTab,
        isSearchOpen,
        openSearch: () => setIsSearchOpen(true),
        closeSearch: () => setIsSearchOpen(false),
        isSettingsOpen,
        openSettings: () => setIsSettingsOpen(true),
        closeSettings: () => setIsSettingsOpen(false),
        isProfileOpen,
        openProfile: () => setIsProfileOpen(true),
        closeProfile: () => setIsProfileOpen(false),
        isHelpOpen,
        openHelp: () => setIsHelpOpen(true),
        closeHelp: () => setIsHelpOpen(false),
        isAgentGuideOpen,
        openAgentGuide: () => setIsAgentGuideOpen(true),
        closeAgentGuide: () => setIsAgentGuideOpen(false),
        isRAGGuideOpen,
        openRAGGuide: () => setIsRAGGuideOpen(true),
        closeRAGGuide: () => setIsRAGGuideOpen(false),
        isMobileNavOpen,
        toggleMobileNav: () => setIsMobileNavOpen(prev => !prev),
        isSidebarCollapsed,
        toggleSidebar: () => setIsSidebarCollapsed(prev => !prev),
        setIsSidebarCollapsed,
        toasts,
        addToast,
        removeToast
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error('useWorkspace must be used within a WorkspaceProvider');
  return context;
}
