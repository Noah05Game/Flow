export default function SettingsPanel({ open, onClose, appName, poweredBy, theme, onToggleTheme, models, model, onModelChange }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/30 px-4" onClick={onClose}>
      <div
        className="glass w-full max-w-sm rounded-xl2 p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">Settings</h2>
          <button onClick={onClose} className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200">
            ✕
          </button>
        </div>

        <div className="mt-4 space-y-4 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-neutral-600 dark:text-neutral-300">Appearance</span>
            <button
              onClick={onToggleTheme}
              className="rounded-full bg-black/5 px-3 py-1 text-xs font-medium dark:bg-white/10"
            >
              {theme === 'dark' ? 'Dark' : 'Light'}
            </button>
          </div>

          <div>
            <span className="text-neutral-600 dark:text-neutral-300">Default model</span>
            <select
              value={model}
              onChange={(e) => onModelChange(e.target.value)}
              className="mt-1 w-full rounded-lg border border-black/10 bg-white/70 px-2 py-1.5 text-sm dark:border-white/10 dark:bg-black/30"
            >
              {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div className="border-t border-black/5 pt-3 text-xs text-neutral-400 dark:border-white/10">
            {appName} is powered by {poweredBy}. Conversations are stored only in your browser.
          </div>
        </div>
      </div>
    </div>
  );
}
