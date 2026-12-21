import { Link } from 'react-router-dom';

const VARIANTS = {
  primary: 'border-ink bg-ink text-white hover:border-ink-hover hover:bg-ink-hover',
  secondary: 'border-line-strong bg-surface text-ink hover:bg-surface-muted',
  danger: 'border-danger bg-danger text-white hover:border-danger-hover hover:bg-danger-hover',
};

const BASE =
  'inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md border px-4 text-sm font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50';

// Renders a button, or a link that looks like one when you pass `to`.
export default function Button({ variant = 'primary', to, className = '', ...props }) {
  const classes = `${BASE} ${VARIANTS[variant]} ${className}`;
  if (to) return <Link to={to} className={classes} {...props} />;
  return <button type="button" className={classes} {...props} />;
}
