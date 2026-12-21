import Card from './Card.jsx';

export default function EmptyState({ title, text, action }) {
  return (
    <Card className="flex flex-col items-center gap-1 px-4 py-10 text-center">
      <p className="text-base font-medium">{title}</p>
      {text && <p className="text-sm text-muted">{text}</p>}
      {action && <div className="mt-3">{action}</div>}
    </Card>
  );
}
