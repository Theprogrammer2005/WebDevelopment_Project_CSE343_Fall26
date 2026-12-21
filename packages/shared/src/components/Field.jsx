import { useId } from 'react';

const CONTROL =
  'w-full rounded-md border border-line-strong bg-surface px-3 text-base placeholder:text-muted focus-visible:outline-2 focus-visible:outline-accent aria-invalid:border-danger';

// A label with its input and error message. Use `as="select"` or `as="textarea"` for the others.
export default function Field({ label, error, as: Control = 'input', className = '', ...props }) {
  const id = useId();
  const size = Control === 'textarea' ? 'min-h-24 py-2' : 'h-10';

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <Control
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${CONTROL} ${size}`}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
