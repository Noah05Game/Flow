export default function Sidebar({
  appName,
  conversations,
  activeId,
  onSelect,
  onNewChat,
  onClearAll,
  onDelete,
  open,
  onOpenSettings,
}) {
  return (
    <aside
      className={`glass fixed inset-y-0 left-0 z-20 flex w-72 flex-col gap-3 p-4 transition-transform duration-200 md:static md:translate-x-0 ${
        open ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="flex items-center gap-2 px-1 pb-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-accent to-accent-soft text-sm font-semibold text-white">
          {appName?.[0] || 'F'}
        </div>
        <span className="text-base font-semibold tracking-tight">{appName}</span>
      </div>

      <button
        onClick={onNewChat}
        className="w-full rounded-xl2 bg-accent px-3 py-2 text-sm font-medium text-white transition-transform hover:-translate-y-0.5 active:translate-y-0"
      >
        + New chat
      </button>

      <div className="mt-1 flex-1 space-y-1 overflow-y-auto">
        {conversations.length === 0 && (
          <p className="px-2 py-4 text-center text-xs text-neutral-400">No conversations yet</p>
        )}
        {conversations.map((c) => (
          <div
            key={c.id}
            className={`group flex items-center justify-between gap-1 rounded-lg px-2 py-2 text-sm cursor-pointer transition-colors ${
              c.id === activeId
                ? 'bg-accent/15 text-accent'
                : 'hover:bg-black/5 dark:hover:bg-white/10 text-neutral-700 dark:text-neutral-300'
            }`}
            onClick={() => onSelect(c.id)}
          >
            <span className="truncate">{c.title || 'New conversation'}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(c.id);
              }}
              className="hidden shrink-0 text-neutral-400 hover:text-red-500 group-hover:block"
              aria-label="Delete conversation"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <div className="space-y-1 border-t border-black/5 dark:border-white/10 pt-3">
        <button
          onClick={onOpenSettings}
          className="w-full rounded-lg px-2 py-2 text-left text-sm text-neutral-600 hover:bg-black/5 dark:text-neutral-300 dark:hover:bg-white/10"
        >
          ⚙ Settings
        </button>
        <button
          onClick={onClearAll}
          className="w-full rounded-lg px-2 py-2 text-left text-sm text-neutral-600 hover:bg-black/5 dark:text-neutral-300 dark:hover:bg-white/10"
        >
          🗑 Clear all history
        </button>
      </div>
    </aside>
  );
}
