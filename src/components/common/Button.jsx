/**
 * Reusable button component.
 * Variants keep styling consistent across the app.
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  disabled = false,
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2';
  const variants = {
    primary: 'bg-ink text-white hover:bg-[#333] active:bg-black',
    secondary: 'bg-transparent text-ink border border-ink hover:bg-ink hover:text-white',
    ghost: 'bg-transparent text-ink hover:bg-surface-alt',
    danger: 'bg-danger text-white hover:bg-[#b13f3f]',
    accent: 'bg-accent text-white hover:bg-[#a45d40]',
  };
  const sizes = {
    sm: 'text-xs px-3 py-2 rounded-md',
    md: 'text-sm px-5 py-3 rounded-md',
    lg: 'text-sm px-6 py-3.5 rounded-md',
  };
  const classes = [base, variants[variant] || variants.primary, sizes[size] || sizes.md, className].join(' ');
  return (
    <button type={type} disabled={disabled} className={classes} {...props}>
      {children}
    </button>
  );
}
