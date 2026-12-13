import { Link } from 'react-router-dom';

const base =
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50';

const variants = {
  primary: 'bg-brand-500 text-white hover:bg-brand-300 active:bg-brand-700 shadow-sm',
  gold: 'bg-secondary-500 text-dark-900 hover:bg-secondary-300 active:bg-secondary-700 shadow-sm',
  outlineBrand: 'border-2 border-brand-700 bg-white text-dark-900 hover:bg-brand-50 active:bg-brand-100',
  secondary: 'border border-light-400 bg-white text-dark-900 hover:border-brand-700 hover:bg-brand-50',
  ghost: 'text-brand-800 hover:bg-brand-50',
  danger: 'bg-negative text-white hover:bg-negative-700',
  teal: 'bg-brand-700 text-white hover:bg-brand-800',
};

const sizes = {
  sm: 'h-9 px-3.5 text-xs',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-base sm:h-14 sm:px-8 sm:text-lg',
};

export function Button({ variant = 'primary', size = 'md', className = '', loading = false, children, ...props }) {
  const classes = `${base} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`;
  return (
    <button className={classes} disabled={props.disabled || loading} {...props}>
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current/40 border-t-current" aria-hidden="true" />
      )}
      {children}
    </button>
  );
}

export function ButtonLink({ to, variant = 'primary', size = 'md', className = '', children, ...props }) {
  return (
    <Link to={to} className={`${base} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`} {...props}>
      {children}
    </Link>
  );
}

export default Button;
