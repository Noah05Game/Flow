import { useEffect, useRef, useState } from 'react';
import Message from './Message.jsx';
import EmptyState from './EmptyState.jsx';

export default function ChatWindow({
  appName,
  poweredBy,
  messages,
  isDark,
  isStreaming,
  onSend,
  onStop,
  onRegenerate,
  error,
}) {
  const [input, setInput] = useState('');
  const scrollRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isStreaming]);

  const handleSubmit = (e) => {
    e?.preventDefault();
    const text = input.trim();
    if (!text || isStreaming) return;
    onSend(text);
    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const autoGrow = (e) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 200)}px`;
  };

  const lastAssistantExists = messages.some((m) => m.role === 'assistant');

  return (
    <div className="flex h-full flex-col">
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-6 md:px-8">
        {messages.length === 0 ? (
          <EmptyState appName={appName} poweredBy={poweredBy} onSuggestion={onSend} />
        ) : (
          <div className="mx-auto flex max-w-2xl flex-col gap-5">
            {messages.map((m, i) => (
              <Message key={i} role={m.role} content={m.content} isDark={isDark} appName={appName} />
            ))}
            {isStreaming && (
              <div className="flex items-center gap-1 pl-11 text-neutral-400">
                <span className="h-1.5 w-1.5 animate-pulseDot rounded-full bg-current [animation-delay:-0.3s]" />
                <span className="h-1.5 w-1.5 animate-pulseDot rounded-full bg-current [animation-delay:-0.15s]" />
                <span className="h-1.5 w-1.5 animate-pulseDot rounded-full bg-current" />
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mx-auto w-full max-w-2xl px-4 pb-4 md:px-8">
        {error && (
          <div className="mb-2 rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-500">{error}</div>
        )}

        <div className="flex items-center justify-between px-1 pb-1">
          {lastAssistantExists && !isStreaming ? (
            <button
              onClick={onRegenerate}
              className="text-xs font-medium text-neutral-500 hover:text-accent dark:text-neutral-400"
            >
              ↻ Regenerate response
            </button>
          ) : (
            <span />
          )}
          {isStreaming && (
            <button
              onClick={onStop}
              className="text-xs font-medium text-neutral-500 hover:text-red-500 dark:text-neutral-400"
            >
              ■ Stop generating
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="glass flex items-end gap-2 rounded-xl2 p-2">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={autoGrow}
            onKeyDown={handleKeyDown}
            rows={1}
            placeholder={`Message ${appName}...`}
            className="max-h-[200px] flex-1 resize-none bg-transparent px-2 py-1.5 text-sm outline-none placeholder:text-neutral-400"
          />
          <button
            type="submit"
            disabled={!input.trim() || isStreaming}
            className="shrink-0 rounded-full bg-accent px-4 py-2 text-sm font-medium text-white transition-opacity disabled:opacity-40"
          >
            Send
          </button>
        </form>
        <p className="mt-2 text-center text-[11px] text-neutral-400">
          {appName} can make mistakes. Consider checking important information.
        </p>
      </div>
    </div>
  );
}
