import React, { useState, useEffect, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { Chat } from './components/Chat';
import { RightPanel } from './components/RightPanel';
import { Message, AgentLog, ModelOption, HealthStatus } from './types';
import { db } from './lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { Layers, X } from 'lucide-react';

const ADMIN_USERNAME = import.meta.env.VITE_ADMIN_USERNAME || '';
const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || '';

export default function App() {
  const [guestName, setGuestName] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [guestTempName, setGuestTempName] = useState('');
  const [adminTempPassword, setAdminTempPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [messages, setMessages] = useState<Message[]>([]);
  const [logs, setLogs] = useState<AgentLog[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);

  const [models, setModels] = useState<ModelOption[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>('auto');
  const [fastMode, setFastMode] = useState<boolean>(true);
  const [health, setHealth] = useState<HealthStatus | null>(null);

  const [leftDrawerOpen, setLeftDrawerOpen] = useState(false);
  const [rightDrawerOpen, setRightDrawerOpen] = useState(false);

  const refreshHealth = useCallback(async () => {
    try {
      const [hRes, mRes] = await Promise.all([fetch('/api/health'), fetch('/api/models')]);
      if (hRes.ok) setHealth(await hRes.json());
      if (mRes.ok) {
        const mData = await mRes.json();
        if (Array.isArray(mData.models)) setModels(mData.models);
      }
    } catch (err) {
      console.error('Failed to fetch health/models:', err);
    }
  }, []);

  useEffect(() => {
    refreshHealth();
  }, [refreshHealth]);

  const handleSend = async (text: string) => {
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date()
    };

    const historyPayload = messages.slice(-6).map(m => ({ role: m.role, content: m.content }));
    setMessages(prev => [...prev, userMsg]);
    setIsProcessing(true);
    setLogs([]);
    setSelectedMessageId(null);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: text,
          history: historyPayload,
          model: selectedModel,
          fastMode
        })
      });

      if (!res.body) throw new Error('No response body');

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let streamData = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        streamData += decoder.decode(value, { stream: true });
        const events = streamData.split('\n\n');
        streamData = events.pop() || '';

        for (const eventBlock of events) {
          const lines = eventBlock.split('\n');
          let eventType = 'message';
          let eventData = '';

          for (const line of lines) {
            if (line.startsWith('event: ')) eventType = line.substring(7);
            if (line.startsWith('data: ')) eventData = line.substring(6);
          }

          if (eventData) {
            try {
              const parsed = JSON.parse(eventData);

              if (eventType === 'status' || eventType === 'log') {
                setLogs(prev => [...prev, {
                  id: Math.random().toString(),
                  agent: parsed.agent || 'system',
                  message: parsed.message || (parsed.data ? 'Generated data payload' : 'Processing...'),
                  data: parsed.data,
                  timestamp: new Date()
                }]);
              }

              if (eventType === 'result') {
                const assistantMsgId = (Date.now() + 1).toString();
                const assistantMsg: Message = {
                  id: assistantMsgId,
                  role: 'assistant',
                  content: parsed.answer,
                  timestamp: new Date(),
                  verification: parsed.verification,
                  plan: parsed.plan,
                  router_decision: parsed.router_decision,
                  graph_paths: parsed.graph_paths,
                  graph_data: parsed.graph_data,
                  eval_metrics: parsed.eval_metrics,
                  retrieved_chunks: parsed.retrieved_chunks
                };
                setMessages(prev => [...prev, assistantMsg]);
                setSelectedMessageId(assistantMsgId);
              }

              if (eventType === 'error') {
                setLogs(prev => [...prev, {
                  id: Math.random().toString(),
                  agent: 'system',
                  message: 'Error: ' + parsed.message,
                  timestamp: new Date()
                }]);
              }
            } catch (e) {
              console.error('SSE parse error', e, eventData);
            }
          }
        }
      }
    } catch (error) {
      console.error('Chat error:', error);
      setLogs(prev => [...prev, {
        id: Math.random().toString(),
        agent: 'system',
        message: 'Connection to Agent Matrix failed.',
        timestamp: new Date()
      }]);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: '⚠️ **Agent Matrix Connection Issue**\n\nCould not reach the backend stream. Check that the server is running and try again.',
        timestamp: new Date()
      }]);
    } finally {
      setIsProcessing(false);
    }
  };

  const selectedMessage = messages.find(m => m.id === selectedMessageId && m.role === 'assistant') || null;

  if (!guestName && !isAdmin) {
    const isAdminMode = Boolean(ADMIN_USERNAME && ADMIN_PASSWORD && guestTempName.trim().toLowerCase() === ADMIN_USERNAME.toLowerCase());

    const enterWorkspace = async (nameToUse: string) => {
      const cleanName = nameToUse.trim() || 'Guest Explorer';
      setGuestName(cleanName);
      try {
        if (db) {
          await addDoc(collection(db, 'guests'), {
            name: cleanName,
            loginTime: new Date()
          });
        }
      } catch (err) {
        console.error('Error saving guest:', err);
      }
    };

    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-hd-bg text-hd-text font-sans p-4">
        <div className="bg-hd-panel p-8 rounded-xl border border-hd-border shadow-2xl text-center w-full max-w-md">
          <div className="w-12 h-12 rounded-xl bg-hd-accent/15 border border-hd-accent/30 flex items-center justify-center mx-auto mb-4">
            <Layers className="w-6 h-6 text-hd-accent" />
          </div>
          <h1 className="text-2xl font-bold mb-1 text-hd-text tracking-tight">Enterprise GraphRAG Matrix</h1>
          <p className="text-hd-muted text-xs mb-6">Hybrid Vector + Knowledge Graph Retrieval with Claim Verification</p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setLoginError('');
              if (isAdminMode) {
                if (adminTempPassword === ADMIN_PASSWORD) {
                  setIsAdmin(true);
                } else {
                  setLoginError('Invalid admin password.');
                }
              } else if (guestTempName.trim()) {
                await enterWorkspace(guestTempName);
              }
            }}
            className="flex flex-col gap-3"
          >
            <input
              type="text"
              placeholder="Enter display name (or click Demo below)..."
              className="px-4 py-2.5 rounded-md bg-hd-bg border border-hd-border focus:outline-none focus:border-hd-accent text-hd-text text-sm"
              value={guestTempName}
              onChange={(e) => { setGuestTempName(e.target.value); setLoginError(''); }}
              autoFocus
            />
            {isAdminMode && (
              <input
                type="password"
                placeholder="Admin Password"
                className="px-4 py-2.5 rounded-md bg-hd-bg border border-hd-border focus:outline-none focus:border-hd-accent text-hd-text text-sm"
                value={adminTempPassword}
                onChange={(e) => setAdminTempPassword(e.target.value)}
              />
            )}
            {loginError && <p className="text-red-400 text-xs text-left">{loginError}</p>}
            <button
              type="submit"
              disabled={!guestTempName.trim() || (isAdminMode && !adminTempPassword)}
              className="px-4 py-2.5 bg-hd-accent text-white rounded-md font-medium text-sm disabled:opacity-50 hover:bg-hd-blue transition-colors"
            >
              {isAdminMode ? 'Login as Admin' : 'Enter Workspace'}
            </button>
          </form>

          <button
            type="button"
            onClick={() => enterWorkspace('Demo Explorer')}
            className="mt-3 w-full px-4 py-2 bg-hd-bg border border-hd-border hover:border-hd-accent text-hd-muted hover:text-hd-text rounded-md text-xs font-mono transition-colors"
          >
            Quick Launch Demo Workspace →
          </button>

          <div className="mt-6 pt-4 border-t border-hd-border flex justify-between text-[10px] text-hd-muted font-mono">
            <span>FREE TIER AI READY</span>
            <span>LOCAL + CLOUD HYBRID</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-hd-bg text-hd-text overflow-hidden font-sans relative">
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex h-full">
        <Sidebar
          guestName={isAdmin ? `${ADMIN_USERNAME} (Admin)` : guestName || undefined}
          health={health}
          onRefreshHealth={refreshHealth}
        />
      </div>

      {/* Mobile Left Drawer */}
      {leftDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="relative z-10 h-full">
            <Sidebar
              guestName={isAdmin ? `${ADMIN_USERNAME} (Admin)` : guestName || undefined}
              health={health}
              onRefreshHealth={refreshHealth}
            />
            <button
              onClick={() => setLeftDrawerOpen(false)}
              className="absolute top-3 right-3 p-1 rounded bg-hd-bg border border-hd-border text-hd-muted"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 bg-black/60" onClick={() => setLeftDrawerOpen(false)} />
        </div>
      )}

      {/* Center Chat */}
      <Chat
        messages={messages}
        isProcessing={isProcessing}
        onSend={handleSend}
        onClear={() => { setMessages([]); setLogs([]); setSelectedMessageId(null); }}
        selectedMessageId={selectedMessageId}
        onSelectMessage={setSelectedMessageId}
        models={models}
        selectedModel={selectedModel}
        onSelectModel={setSelectedModel}
        fastMode={fastMode}
        onToggleFastMode={() => setFastMode(f => !f)}
        hasDocuments={(health?.stats.documents ?? 0) > 0}
        onToggleLeftDrawer={() => setLeftDrawerOpen(true)}
        onToggleRightDrawer={() => setRightDrawerOpen(true)}
      />

      {/* Desktop Right Panel */}
      <div className="hidden xl:flex h-full">
        <RightPanel logs={logs} isProcessing={isProcessing} currentMessage={selectedMessage} />
      </div>

      {/* Mobile/Tablet Right Drawer */}
      {rightDrawerOpen && (
        <div className="fixed inset-0 z-50 xl:hidden flex justify-end">
          <div className="flex-1 bg-black/60" onClick={() => setRightDrawerOpen(false)} />
          <div className="relative z-10 h-full w-full max-w-[380px]">
            <button
              onClick={() => setRightDrawerOpen(false)}
              className="absolute top-2 right-2 z-20 p-1 rounded bg-hd-bg border border-hd-border text-hd-muted"
            >
              <X className="w-4 h-4" />
            </button>
            <RightPanel logs={logs} isProcessing={isProcessing} currentMessage={selectedMessage} />
          </div>
        </div>
      )}
    </div>
  );
}
