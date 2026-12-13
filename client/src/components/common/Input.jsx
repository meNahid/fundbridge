import { forwardRef } from 'react';

export const Input = forwardRef(function Input({ label, id, error, hint, className = '', ...props }, ref) {
  const inputId = id || props.name;
  return (
    <div className={className}>
      {label && (
        <label htmlFor={inputId} className="fb-label">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        className={`fb-input ${error ? 'border-danger focus:border-danger focus:ring-danger/20' : ''}`}
        aria-invalid={Boolean(error)}
        {...props}
      />
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && <p className="mt-1 text-xs font-medium text-danger">{error}</p>}
    </div>
  );
});

export const Select = forwardRef(function Select({ label, id, error, hint, className = '', children, ...props }, ref) {
  const inputId = id || props.name;
  return (
    <div className={className}>
      {label && (
        <label htmlFor={inputId} className="fb-label">
          {label}
        </label>
      )}
      <select
        ref={ref}
        id={inputId}
        className={`fb-input ${error ? 'border-danger focus:border-danger focus:ring-danger/20' : ''}`}
        aria-invalid={Boolean(error)}
        {...props}
      >
        {children}
      </select>
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && <p className="mt-1 text-xs font-medium text-danger">{error}</p>}
    </div>
  );
});

export const Textarea = forwardRef(function Textarea({ label, id, error, hint, className = '', rows = 4, ...props }, ref) {
  const inputId = id || props.name;
  return (
    <div className={className}>
      {label && (
        <label htmlFor={inputId} className="fb-label">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        className={`fb-input ${error ? 'border-danger focus:border-danger focus:ring-danger/20' : ''}`}
        aria-invalid={Boolean(error)}
        {...props}
      />
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && <p className="mt-1 text-xs font-medium text-danger">{error}</p>}
    </div>
  );
});

export default Input;
