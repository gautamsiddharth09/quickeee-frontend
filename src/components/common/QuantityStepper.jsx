/**
 * Quantity stepper used in the shopping bag.
 */
import { Minus, Plus } from 'lucide-react';

export default function QuantityStepper({ value, onDecrease, onIncrease, min = 1, max = 10 }) {
  return (
    <div className="inline-flex items-center border border-line rounded-md bg-white">
      <button
        type="button"
        onClick={onDecrease}
        disabled={value <= min}
        aria-label="Decrease quantity"
        className="w-9 h-9 flex items-center justify-center text-ink-muted hover:text-ink disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        <Minus size={15} />
      </button>
      <span className="w-9 text-center text-sm font-medium text-ink tabular-nums" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        onClick={onIncrease}
        disabled={value >= max}
        aria-label="Increase quantity"
        className="w-9 h-9 flex items-center justify-center text-ink-muted hover:text-ink disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        <Plus size={15} />
      </button>
    </div>
  );
}
