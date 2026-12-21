export default function Card({ className = '', ...props }) {
  return <div className={`rounded-lg border border-line bg-surface p-4 ${className}`} {...props} />;
}
