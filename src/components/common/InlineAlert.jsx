import { CheckCircle, XCircle, Info, AlertTriangle, X } from 'lucide-react';

/**
 * Inline alert/message used for form and payment feedback.
 */
const styles = {
  success: 'bg-success-soft text-success border-success/20',
  error: 'bg-danger-soft text-danger border-danger/20',
  info: 'bg-surface-alt text-ink border-line',
  warn: 'bg-warn-soft text-warn border-warn/20',
};
const icons = { success: CheckCircle, error: XCircle, info: Info, warn: AlertTriangle };

export default function InlineAlert({ type = 'info', children, onClose, className = '' }) {
  const Icon = icons[type] || Info;
  return (
    <div className={lex items-start gap-3 border rounded-lg px-4 py-3 text-sm  } role="status">
      <Icon size={18} className="mt-0.5 shrink-0" />
      <div className="flex-1">{children}</div>
      {onClose && (
        <button onClick={onClose} aria-label="Dismiss" className="p-0.5 hover:opacity-70">
          <X size={16} />
        </button>
      )}
    </div>
  );
}
