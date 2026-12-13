import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import { useWorkspace } from './WorkspaceContext';

export interface ChatMessage {
  id: number | string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  agent?: string;
  meta_data?: Record<string, any>;
  created_at?: string;
}

export interface ConversationSummary {
  id: number | string;
  title: string;
  model: string;
  agent: string;
  is_pinned?: boolean;
  messages?: ChatMessage[];
  created_at?: string;
  updated_at?: string;
}

interface ChatContextType {
  conversations: ConversationSummary[];
  currentConversationId: number | string | null;
  messages: ChatMessage[];
  selectedModel: string;
  setSelectedModel: (m: string) => void;
  selectedAgent: string;
  setSelectedAgent: (a: string) => void;
  isGenerating: boolean;
  activeRoutingNotice: string | null;
  sendMessage: (text: string) => Promise<void>;
  selectConversation: (id: number | string) => Promise<void>;
  startNewChat: () => void;
  deleteConversation: (id: number | string) => Promise<void>;
  togglePinConversation: (id: number | string, isPinned: boolean) => Promise<void>;
  loadConversations: () => Promise<void>;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const { addToast, setActiveTab } = useWorkspace();
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<number | string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>('gemini-flash-latest');
  const [selectedAgent, setSelectedAgent] = useState<string>('orchestrator');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [activeRoutingNotice, setActiveRoutingNotice] = useState<string | null>(null);

  const loadConversations = async () => {
    try {
      const list = await api.listConversations();
      if (Array.isArray(list)) {
        setConversations(list as ConversationSummary[]);
        if (list.length > 0 && currentConversationId === null) {
          selectConversation(list[0].id);
        }
      }
    } catch {
      // Fallback
    }
  };

  useEffect(() => {
    loadConversations();
  }, []);

  const selectConversation = async (id: number | string) => {
    setCurrentConversationId(id);
    try {
      const conv = await api.getConversation(id);
      if (conv && conv.messages) {
        setMessages(
          conv.messages.map((m: any, idx: number) => ({
            id: m.id || idx,
            role: m.role,
            content: m.content,
            agent: m.agent,
            meta_data: m.meta_data,
            created_at: m.created_at
          }))
        );
        if ((conv as any)?.model) setSelectedModel((conv as any).model);
        if ((conv as any)?.agent) setSelectedAgent((conv as any).agent);
      }
    } catch (e) {
      console.error('Error fetching conversation:', e);
    }
  };

  const startNewChat = () => {
    setCurrentConversationId(null);
    setMessages([]);
    setActiveTab('chat');
  };

  const sendMessage = async (text: string) => {
    if (!text.trim() || isGenerating) return;

    const userMsg: ChatMessage = {
      id: `temp-${Date.now()}`,
      role: 'user',
      content: text,
      agent: selectedAgent,
      created_at: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setIsGenerating(true);

    // Dynamic routing banner simulation
    const lower = text.toLowerCase();
    if (lower.includes('schedule') || lower.includes('meeting') || lower.startsWith('/schedule')) {
      setActiveRoutingNotice('⚡ Routed to Scheduler Agent');
    } else if (lower.includes('research') || lower.startsWith('/research')) {
      setActiveRoutingNotice('🔍 Using Researcher Agent');
    } else if (lower.includes('summarize') || lower.startsWith('/summarize')) {
      setActiveRoutingNotice('📝 Routed to Summarizer Agent');
    } else if (lower.includes('task') || lower.startsWith('/task')) {
      setActiveRoutingNotice('📋 Routed to Task Agent');
    } else {
      setActiveRoutingNotice('⚡ Orchestrator Processing...');
    }

    try {
      const res = await api.sendMessage(
        text,
        currentConversationId || undefined,
        selectedModel,
        selectedAgent
      );

      if (res && res.content) {
        const asstMsg: ChatMessage = {
          id: res.message_id || Date.now(),
          role: 'assistant',
          content: res.content,
          agent: res.agent || selectedAgent,
          meta_data: (res as any).meta_data,
          created_at: res.created_at || new Date().toISOString()
        };

        setMessages(prev => [...prev, asstMsg]);

        if (res.conversation_id && currentConversationId !== res.conversation_id) {
          setCurrentConversationId(res.conversation_id);
          loadConversations();
        }

        if ((res as any).meta_data?.event_id) {
          addToast({
            title: 'Calendar Event Created',
            message: 'Your meeting was added to the schedule.',
            type: 'success'
          });
        } else if ((res as any).meta_data?.task_id) {
          addToast({
            title: 'Task Created',
            message: 'Added to your Task Board with subtasks.',
            type: 'success'
          });
        }
      }
    } catch {
      addToast({
        title: 'Response Error',
        message: 'Could not complete AI request. Operating in fallback mode.',
        type: 'error'
      });
    } finally {
      setIsGenerating(false);
      setTimeout(() => setActiveRoutingNotice(null), 3000);
    }
  };

  const deleteConversation = async (id: number | string) => {
    try {
      await api.deleteConversation(id);
      setConversations(prev => prev.filter(c => c.id !== id));
      if (currentConversationId === id) {
        startNewChat();
      }
      addToast({ title: 'Conversation deleted', type: 'info' });
    } catch {
      addToast({ title: 'Failed to delete conversation', type: 'error' });
    }
  };

  const togglePinConversation = async (id: number | string, isPinned: boolean) => {
    try {
      await api.pinConversation(id, isPinned);
      setConversations(prev =>
        prev.map(c => (c.id === id ? { ...c, is_pinned: isPinned } : c))
      );
      addToast({ title: isPinned ? 'Pinned conversation' : 'Unpinned conversation', type: 'info' });
    } catch {
      // Fallback
    }
  };

  return (
    <ChatContext.Provider
      value={{
        conversations,
        currentConversationId,
        messages,
        selectedModel,
        setSelectedModel,
        selectedAgent,
        setSelectedAgent,
        isGenerating,
        activeRoutingNotice,
        sendMessage,
        selectConversation,
        startNewChat,
        deleteConversation,
        togglePinConversation,
        loadConversations
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (!context) throw new Error('useChat must be used within a ChatProvider');
  return context;
}
