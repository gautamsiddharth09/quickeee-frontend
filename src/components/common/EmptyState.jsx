/**
 * Empty state block with icon, title, description and action.
 */
export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="py-16 px-6 text-center flex flex-col items-center">
      {Icon && (
        <div className="w-16 h-16 rounded-full bg-surface-alt border border-line flex items-center justify-center text-ink-muted mb-5">
          <Icon size={28} strokeWidth={1.5} />
        </div>
      )}
      <h3 className="font-display text-2xl text-ink mb-2">{title}</h3>
      {description && <p className="text-sm text-ink-muted max-w-sm mb-6 leading-relaxed">{description}</p>}
      {action}
    </div>
  );
}
