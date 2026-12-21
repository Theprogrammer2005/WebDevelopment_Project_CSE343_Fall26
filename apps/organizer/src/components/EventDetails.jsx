import Button from './Button';
import Badge from './Badge';
import {
  formatDateTime,
  getPriceSummary,
  getTotalCapacity,
} from '../lib/format';

export default function EventDetails({ event, onEdit, onCancel }) {
  const isCancelled = event.status === 'Cancelled';
  const capacity = getTotalCapacity(event.ticketTypes);
  const ticketTypesCount = event.ticketTypes.length;

  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-line bg-surface">
      {event.image ? (
        <img
          src={event.image}
          alt=""
          className="aspect-video w-full bg-surface-muted object-cover"
        />
      ) : (
        <div className="aspect-video w-full bg-surface-muted" />
      )}

      <div className="flex flex-1 flex-col gap-1 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-semibold">{event.title}</h3>
          <Badge status={event.status} />
        </div>

        <p className="text-sm text-muted">{event.category}</p>
        <p className="text-sm text-muted">{formatDateTime(event.dateTime)}</p>
        <p className="text-sm text-muted">{event.venue}</p>
        <p className="text-sm font-medium">
          {getPriceSummary(event.ticketTypes)}
        </p>
        <p className="text-sm text-muted">
          {ticketTypesCount}{' '}
          {ticketTypesCount === 1 ? 'ticket type' : 'ticket types'} ·{' '}
          {capacity} {capacity === 1 ? 'ticket' : 'tickets'} total
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="secondary" onClick={onEdit} disabled={isCancelled}>
            Edit
          </Button>

          {!isCancelled && (
            <Button variant="danger" onClick={onCancel}>
              Cancel event
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}