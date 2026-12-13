import type { AppProps } from 'next/app';
import { ThemeProvider } from '../context/ThemeContext';
import { AuthProvider } from '../context/AuthContext';
import { WorkspaceProvider } from '../context/WorkspaceContext';
import { ChatProvider } from '../context/ChatContext';
import ToastContainer from '../components/common/ToastContainer';
import GlobalSearchModal from '../components/common/GlobalSearchModal';
import UserProfileModal from '../components/account/UserProfileModal';
import SettingsModal from '../components/account/SettingsModal';
import HelpShortcutsModal from '../components/common/HelpShortcutsModal';
import AgentRoutingModal from '../components/common/AgentRoutingModal';
import DocumentRAGModal from '../components/common/DocumentRAGModal';
import '../assets/styles/globals.css';

export default function App({ Component, pageProps }: AppProps) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <WorkspaceProvider>
          <ChatProvider>
            <Component {...pageProps} />
            <ToastContainer />
            <GlobalSearchModal />
            <UserProfileModal />
            <SettingsModal />
            <HelpShortcutsModal />
            <AgentRoutingModal />
            <DocumentRAGModal />
          </ChatProvider>
        </WorkspaceProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
