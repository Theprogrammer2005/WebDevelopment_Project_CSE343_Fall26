const BUTTON_BASE =
  'inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md border px-4 text-sm font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50';

const PRIMARY =
  'border-ink bg-ink text-white hover:border-ink-hover hover:bg-ink-hover';

export default function PageHeader({ title, subtitle, onAdd }) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex min-w-0 flex-col gap-2">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
          <p className="mt-1 text-sm text-muted">{subtitle}</p>
        </div>
      </div>

      
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onAdd}
            className={`${BUTTON_BASE} ${PRIMARY}`}
          >
            Add event
          </button>
        </div>
      
    </header>
  );
}