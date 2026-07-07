import { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark, oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';

export default function CodeBlock({ inline, className, children, isDark }) {
  const [copied, setCopied] = useState(false);
  const match = /language-(\w+)/.exec(className || '');
  const codeString = String(children).replace(/\n$/, '');

  if (inline) {
    return (
      <code className="rounded bg-neutral-200/70 dark:bg-neutral-800/70 px-1.5 py-0.5 text-[13px]">
        {children}
      </code>
    );
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeString);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard may be unavailable; fail silently.
    }
  };

  return (
    <div className="relative my-3 overflow-hidden rounded-xl2 border border-black/5 dark:border-white/10">
      <div className="flex items-center justify-between bg-neutral-100/80 dark:bg-neutral-900/80 px-3 py-1.5 text-xs text-neutral-500 dark:text-neutral-400">
        <span>{match?.[1] || 'code'}</span>
        <button
          onClick={handleCopy}
          className="rounded-md px-2 py-0.5 text-xs font-medium text-accent hover:bg-accent/10 transition-colors"
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <SyntaxHighlighter
        language={match?.[1] || 'text'}
        style={isDark ? oneDark : oneLight}
        customStyle={{ margin: 0, padding: '0.9rem', fontSize: '13px', background: 'transparent' }}
        wrapLongLines
      >
        {codeString}
      </SyntaxHighlighter>
    </div>
  );
}
