const TONES = {
  success: 'border-success bg-success-soft text-success',
  warning: 'border-warning bg-warning-soft text-warning',
  danger: 'border-danger bg-danger-soft text-danger',
};

// Tells people the result of something they did. Shows nothing while it has no text.
export default function Message({ tone = 'danger', children }) {
  return (
    <div role="status" className="empty:hidden">
      {children && (
        <p className={`rounded-md border px-3 py-2 text-sm font-medium ${TONES[tone]}`}>
          {children}
        </p>
      )}
    </div>
  );
}
