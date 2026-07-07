import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import CodeBlock from './CodeBlock.jsx';

export default function Message({ role, content, isDark, appName }) {
  const isUser = role === 'user';

  return (
    <div className={`flex w-full gap-3 animate-fadeUp ${isUser ? 'flex-row' : 'flex-row-reverse'}`}>
      <div
        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
          isUser
            ? 'bg-neutral-200 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200'
            : 'bg-gradient-to-br from-accent to-accent-soft text-white'
        }`}
      >
        {isUser ? 'You' : appName?.[0] || 'F'}
      </div>

      <div
        className={`max-w-[78%] rounded-xl2 px-4 py-2.5 text-[14.5px] leading-relaxed ${
          isUser
            ? 'bg-accent text-white rounded-tl-sm'
            : 'glass rounded-tr-sm text-neutral-900 dark:text-neutral-100'
        }`}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap break-words">{content}</p>
        ) : (
          <div className="prose prose-sm dark:prose-invert max-w-none prose-p:my-2 prose-pre:my-0 prose-pre:bg-transparent prose-pre:p-0">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                code: ({ inline, className, children }) => (
                  <CodeBlock inline={inline} className={className} isDark={isDark}>
                    {children}
                  </CodeBlock>
                ),
                a: ({ children, ...props }) => (
                  <a {...props} className="text-accent underline" target="_blank" rel="noreferrer">
                    {children}
                  </a>
                ),
              }}
            >
              {content || ' '}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
}
