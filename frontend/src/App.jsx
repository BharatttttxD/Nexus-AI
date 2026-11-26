import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ChatArea from './components/ChatArea';
import AuthModal from './components/AuthModal';
import UpgradeModal from './components/UpgradeModal';
import { authService, aiService } from './services/api';

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('nexus_user');
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      if (parsed) {
        parsed.uid = parsed.uid || parsed.firebaseUid || parsed._id;
      }
      return parsed;
    } catch (e) {
      return null;
    }
  });

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [messages, setMessages] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeAgent, setActiveAgent] = useState('supervisor');
  const [routerPath, setRouterPath] = useState([]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);

  const activeUserId = user?.uid || user?.firebaseUid || user?._id;

  // Auto-prompt login modal if no user
  useEffect(() => {
    if (!user || !activeUserId) {
      setIsAuthModalOpen(true);
    } else {
      refreshUserProfile();
      loadHistory();
    }
  }, [activeUserId]);

  const refreshUserProfile = async () => {
    if (!activeUserId) return;
    try {
      const res = await authService.getProfile(activeUserId);
      if (res.success && res.user) {
        const normalized = {
          ...res.user,
          uid: res.user.uid || res.user.firebaseUid || activeUserId
        };
        setUser(normalized);
        localStorage.setItem('nexus_user', JSON.stringify(normalized));
      }
    } catch (err) {
      console.warn('[Profile Refresh Warning]:', err.message);
    }
  };

  const loadHistory = async () => {
    if (!activeUserId) return;
    try {
      const res = await aiService.getConversations(activeUserId);
      if (res.success && Array.isArray(res.conversations)) {
        setConversations(res.conversations);
      }
    } catch (err) {
      console.warn('[History Load Warning]:', err.message);
    }
  };

  const handleLoginSuccess = (userData, token) => {
    const normalized = {
      ...userData,
      uid: userData.uid || userData.firebaseUid || userData._id
    };
    setUser(normalized);
    localStorage.setItem('nexus_user', JSON.stringify(normalized));
    if (token) {
      localStorage.setItem('nexus_token', token);
    }
    setIsAuthModalOpen(false);
  };

  const handleLogout = () => {
    setUser(null);
    setMessages([]);
    localStorage.removeItem('nexus_user');
    localStorage.removeItem('nexus_token');
    setIsAuthModalOpen(true);
  };

  const handleNewChat = () => {
    setMessages([]);
    setActiveAgent('supervisor');
    setRouterPath([]);
  };

  const handleSelectConversation = (conv) => {
    setMessages([
      { sender: 'user', text: conv.prompt },
      {
        sender: 'ai',
        text: conv.response,
        agentUsed: conv.agentUsed,
        routerPath: conv.routerPath,
        codePreview: conv.codePreview,
        sources: conv.sources,
        pdfReportUrl: conv.pdfReportUrl
      }
    ]);
  };

  const handleSendMessage = async (promptText) => {
    if (!user || !activeUserId) {
      setIsAuthModalOpen(true);
      return;
    }

    // Append user message immediately
    const userMsg = { sender: 'user', text: promptText };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);
    setActiveAgent('supervisor');
    setRouterPath(['Supervisor Router']);

    // Deduct credit optimistically for free tier
    if (user.plan === 'free') {
      try {
        const deductRes = await authService.deductCredit(activeUserId);
        if (deductRes.success) {
          const updatedUser = { ...user, creditsRemaining: deductRes.creditsRemaining };
          setUser(updatedUser);
          localStorage.setItem('nexus_user', JSON.stringify(updatedUser));
        }
      } catch (dErr) {
        console.warn('[Credit Deduct Warning]:', dErr.message);
      }
    }

    try {
      // Execute multi-agent graph
      const res = await aiService.executePrompt(promptText, activeUserId);

      if (res.success) {
        setActiveAgent(res.agentUsed);
        setRouterPath(res.routerPath || ['Supervisor Router', res.agentUsed, 'Output Synthesizer']);

        const aiMsg = {
          sender: 'ai',
          text: res.response,
          agentUsed: res.agentUsed,
          routerPath: res.routerPath,
          codePreview: res.codePreview,
          sources: res.sources,
          pdfReportUrl: res.pdfReportUrl
        };

        setMessages(prev => [...prev, aiMsg]);
        loadHistory();
      } else {
        setMessages(prev => [
          ...prev,
          {
            sender: 'ai',
            text: `⚠️ **Agent Error:** ${res.error || 'Failed to complete orchestration.'}`,
            agentUsed: 'chat_agent',
            routerPath: ['Supervisor Router', 'Error Handler']
          }
        ]);
      }
    } catch (err) {
      console.error('[Agent Execution Error]:', err);
      setMessages(prev => [
        ...prev,
        {
          sender: 'ai',
          text: `⚠️ **Network / Pipeline Error:** ${err.response?.data?.error?.message || err.message || 'Service temporarily unreachable.'}`,
          agentUsed: 'chat_agent',
          routerPath: ['Supervisor Router', 'Gateway Boundary']
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleUpgradeSuccess = () => {
    const updated = { ...user, plan: 'pro', creditsRemaining: 999999 };
    setUser(updated);
    localStorage.setItem('nexus_user', JSON.stringify(updated));
    refreshUserProfile();
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#F8FAFC] text-slate-900 font-sans">
      {/* Collapsible Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(prev => !prev)}
        user={user}
        onNewChat={handleNewChat}
        conversations={conversations}
        onSelectConversation={handleSelectConversation}
        onOpenUpgrade={() => setIsUpgradeModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main Chat Workspace */}
      <ChatArea
        messages={messages}
        loading={loading}
        activeAgent={activeAgent}
        routerPath={routerPath}
        onSendMessage={handleSendMessage}
        user={user}
        onOpenUpgrade={() => setIsUpgradeModalOpen(true)}
      />

      {/* Auth Modal (Firebase + Guest Login) */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => user && setIsAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* Pro Upgrade Modal (Razorpay) */}
      <UpgradeModal
        isOpen={isUpgradeModalOpen}
        onClose={() => setIsUpgradeModalOpen(false)}
        user={user}
        onUpgradeSuccess={handleUpgradeSuccess}
      />
    </div>
  );
}
