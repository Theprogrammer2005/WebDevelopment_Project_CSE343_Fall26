import Badge from '@app/shared/components/Badge';
import Button from '@app/shared/components/Button';
import EventImage from '@app/shared/components/EventImage';
import { countSold, countTickets, getEventStatus, hasStarted } from '@app/shared/lib/events';
import { formatDateTime, getPriceSummary } from '@app/shared/lib/format';

export default function EventDetails({ event, onCancel }) {
  const status = getEventStatus(event);
  const isOpen = event.status === 'published' && !hasStarted(event);

  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-line bg-surface">
      <EventImage src={event.image} />

      <div className="flex flex-1 flex-col gap-1 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="min-w-0 text-base font-semibold break-words">{event.title}</h3>
          <Badge tone={status.tone}>{status.label}</Badge>
        </div>

        <p className="text-sm text-muted">{event.category}</p>
        <p className="text-sm text-muted">{formatDateTime(event.dateTime)}</p>
        <p className="text-sm text-muted">{event.venue}</p>
        <p className="text-sm font-medium">{getPriceSummary(event.ticketTypes)}</p>
        <p className="text-sm text-muted">
          {countSold(event)} of {countTickets(event)} tickets sold
        </p>

        <div className="mt-auto flex flex-wrap gap-2 pt-3">
          <Button variant="secondary" to={`/events/${event._id}`}>
            Attendees
          </Button>
          {isOpen && (
            <>
              <Button variant="secondary" to={`/events/${event._id}/edit`}>
                Edit
              </Button>
              <Button variant="danger" onClick={onCancel}>
                Cancel event
              </Button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
