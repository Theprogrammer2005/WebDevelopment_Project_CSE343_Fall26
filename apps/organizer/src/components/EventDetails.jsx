const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'EGP',
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

function formatPrice(price) {
  return price === 0 ? 'Free' : priceFormatter.format(price);
}

function formatDate(date) {
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? date : dateFormatter.format(parsed);
}

const BUTTON_BASE =
  'inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md border px-4 text-sm font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50';

const SECONDARY =
  'border-line-strong bg-surface text-ink hover:bg-surface-muted';

const DANGER =
  'border-danger bg-danger text-white hover:border-danger-hover hover:bg-danger-hover';

export default function EventDetails({
  title,
  genre,
  price,
  date,
  tickets,
  image,
  onEdit,
  onDelete,
}) {
  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-line bg-surface">
      {image ? (
        <img
          src={image}
          alt=""
          className="aspect-video w-full bg-surface-muted object-cover"
        />
      ) : (
        <div className="aspect-video w-full bg-surface-muted" />
      )}

      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="text-base font-semibold">{title}</h3>
        <p className="text-sm text-muted">{genre}</p>
        <p className="text-sm text-muted">{formatDate(date)}</p>
        <p className="text-sm font-medium">{formatPrice(price)}</p>
        <p className="text-sm text-muted">Tickets left: {tickets}</p>

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onEdit}
            className={`${BUTTON_BASE} ${SECONDARY}`}
          >
            Edit
          </button>
          <button
            type="button"
            onClick={onDelete}
            className={`${BUTTON_BASE} ${DANGER}`}
          >
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}