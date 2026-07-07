const SUGGESTIONS = [
  'Explain a tricky concept simply',
  'Help me debug a piece of code',
  'Draft an email for me',
  'Plan my week',
];

export default function EmptyState({ appName, poweredBy, onSuggestion }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 px-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-accent-soft text-2xl font-semibold text-white shadow-glass">
        {appName?.[0] || 'F'}
      </div>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{appName}</h1>
        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">Powered by {poweredBy}</p>
      </div>
      <div className="grid w-full max-w-md grid-cols-1 gap-2 sm:grid-cols-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => onSuggestion(s)}
            className="glass rounded-xl2 px-4 py-3 text-left text-sm text-neutral-700 transition-transform hover:-translate-y-0.5 dark:text-neutral-200"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
