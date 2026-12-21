import { Link } from 'react-router-dom';

export default function PageHeader({ title, subtitle, backTo, backLabel = 'Back', actions }) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex min-w-0 flex-col gap-2">
        {backTo && (
          <Link
            to={backTo}
            className="inline-flex h-10 w-fit items-center gap-2 rounded-md text-sm text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span aria-hidden="true">←</span>
            <span>{backLabel}</span>
          </Link>
        )}

        <div className="min-w-0">
          <h1 className="text-2xl font-bold break-words sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
        </div>
      </div>

      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}
