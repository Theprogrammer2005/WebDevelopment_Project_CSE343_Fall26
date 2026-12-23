const TONES = {
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  neutral: 'bg-surface-muted text-muted',
};

export default function Badge({ tone = 'neutral', children }) {
  return (
    <span
      className={`inline-flex w-fit whitespace-nowrap shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}
