import { useEffect, useRef, useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import ChatWindow from './components/ChatWindow.jsx';
import SettingsPanel from './components/SettingsPanel.jsx';
import ModelSelector from './components/ModelSelector.jsx';
import ThemeToggle from './components/ThemeToggle.jsx';

const STORAGE_KEY = 'flow.conversations';
const THEME_KEY = 'flow.theme';
const MODEL_KEY = 'flow.model';

function loadConversations() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function newConversation() {
  return { id: crypto.randomUUID(), title: '', messages: [] };
}

export default function App() {
  const [publicConfig, setPublicConfig] = useState({
    appName: 'Flow',
    poweredBy: '05 AI',
    models: { available: [], default: '' },
  });
  const [conversations, setConversations] = useState(loadConversations);
  const [activeId, setActiveId] = useState(() => loadConversations()[0]?.id || null);
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || 'light');
  const [model, setModel] = useState(() => localStorage.getItem(MODEL_KEY) || '');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState('');

  const abortRef = useRef(null);

  // Load public, non-secret config from the backend on startup.
  useEffect(() => {
    fetch('/api/config')
      .then((r) => r.json())
      .then((cfg) => {
        setPublicConfig(cfg);
        setModel((prev) => prev || cfg.models?.default || cfg.models?.available?.[0]?.id || '');
      })
      .catch(() => setError("Couldn't load Flow's configuration. Is the backend running?"));
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    if (model) localStorage.setItem(MODEL_KEY, model);
  }, [model]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
  }, [conversations]);

  const activeConversation = conversations.find((c) => c.id === activeId) || null;
  const messages = activeConversation?.messages || [];

  function updateConversation(id, updater) {
    setConversations((prev) => prev.map((c) => (c.id === id ? updater(c) : c)));
  }

  function ensureActiveConversation() {
    if (activeConversation) return activeConversation;
    const conv = newConversation();
    setConversations((prev) => [conv, ...prev]);
    setActiveId(conv.id);
    return conv;
  }

  async function streamChat(conversationId, historyMessages) {
    setError('');
    setIsStreaming(true);
    const controller = new AbortController();
    abortRef.current = controller;

    // Add an empty assistant message we will fill in as chunks arrive.
    updateConversation(conversationId, (c) => ({
      ...c,
      messages: [...c.messages, { role: 'assistant', content: '' }],
    }));

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: historyMessages, model }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Flow ran into a problem generating a response.');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data:')) continue;
          const data = trimmed.slice(5).trim();
          if (data === '[DONE]') continue;
          try {
            const parsed = JSON.parse(data);
            const delta = parsed.choices?.[0]?.delta?.content || '';
            if (delta) {
              updateConversation(conversationId, (c) => {
                const msgs = [...c.messages];
                const last = msgs[msgs.length - 1];
                msgs[msgs.length - 1] = { ...last, content: last.content + delta };
                return { ...c, messages: msgs };
              });
            }
          } catch {
            // Ignore malformed chunks; streaming APIs occasionally send partials.
          }
        }
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'Something went wrong talking to Flow.');
      }
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
    }
  }

  function handleSend(text) {
    const conv = ensureActiveConversation();
    const nextMessages = [...conv.messages, { role: 'user', content: text }];
    updateConversation(conv.id, (c) => ({
      ...c,
      title: c.title || text.slice(0, 40),
      messages: nextMessages,
    }));
    streamChat(conv.id, nextMessages);
  }

  function handleStop() {
    abortRef.current?.abort();
  }

  function handleRegenerate() {
    if (!activeConversation || isStreaming) return;
    const msgs = activeConversation.messages;
    const lastUserIndex = [...msgs].map((m) => m.role).lastIndexOf('user');
    if (lastUserIndex === -1) return;
    const trimmed = msgs.slice(0, lastUserIndex + 1);
    updateConversation(activeConversation.id, (c) => ({ ...c, messages: trimmed }));
    streamChat(activeConversation.id, trimmed);
  }

  function handleNewChat() {
    const conv = newConversation();
    setConversations((prev) => [conv, ...prev]);
    setActiveId(conv.id);
    setSidebarOpen(false);
  }

  function handleSelect(id) {
    setActiveId(id);
    setSidebarOpen(false);
  }

  function handleDelete(id) {
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeId === id) setActiveId(null);
  }

  function handleClearAll() {
    setConversations([]);
    setActiveId(null);
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-surface-light text-neutral-900 dark:bg-surface-dark dark:text-neutral-100">
      <Sidebar
        appName={publicConfig.appName}
        conversations={conversations}
        activeId={activeId}
        onSelect={handleSelect}
        onNewChat={handleNewChat}
        onClearAll={handleClearAll}
        onDelete={handleDelete}
        open={sidebarOpen}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {sidebarOpen && (
        <div className="fixed inset-0 z-10 bg-black/20 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-2 px-4 py-3 md:px-6">
          <button
            className="rounded-lg p-1.5 text-neutral-500 hover:bg-black/5 dark:hover:bg-white/10 md:hidden"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            ☰
          </button>
          <div className="flex-1" />
          <ModelSelector models={publicConfig.models?.available} value={model} onChange={setModel} />
          <ThemeToggle theme={theme} onToggle={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))} />
        </header>

        <div className="min-h-0 flex-1">
          <ChatWindow
            appName={publicConfig.appName}
            poweredBy={publicConfig.poweredBy}
            messages={messages}
            isDark={theme === 'dark'}
            isStreaming={isStreaming}
            onSend={handleSend}
            onStop={handleStop}
            onRegenerate={handleRegenerate}
            error={error}
          />
        </div>
      </main>

      <SettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        appName={publicConfig.appName}
        poweredBy={publicConfig.poweredBy}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        models={publicConfig.models?.available || []}
        model={model}
        onModelChange={setModel}
      />
    </div>
  );
}
