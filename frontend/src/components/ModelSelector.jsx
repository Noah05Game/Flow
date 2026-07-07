export default function ModelSelector({ models, value, onChange }) {
  if (!models?.length) return null;
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="glass rounded-full px-3 py-1.5 text-xs font-medium text-neutral-700 dark:text-neutral-200 outline-none cursor-pointer"
    >
      {models.map((m) => (
        <option key={m.id} value={m.id}>
          {m.label}
        </option>
      ))}
    </select>
  );
}
