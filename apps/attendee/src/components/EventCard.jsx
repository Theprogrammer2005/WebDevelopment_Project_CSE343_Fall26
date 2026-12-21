import { Link } from 'react-router-dom';
import Badge from '@app/shared/components/Badge';
import EventImage from '@app/shared/components/EventImage';
import { getEventStatus } from '@app/shared/lib/events';
import { formatDateTime, getPriceSummary } from '@app/shared/lib/format';

export default function EventCard({ event }) {
  const status = getEventStatus(event);

  return (
    <Link
      to={`/events/${event._id}`}
      className="flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface hover:border-line-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <EventImage src={event.image} />
      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="text-base font-semibold">{event.title}</h3>
        <p className="text-sm text-muted">{formatDateTime(event.dateTime)}</p>
        <p className="text-sm text-muted">{event.venue}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
          <p className="text-sm font-medium">{getPriceSummary(event.ticketTypes)}</p>
          <Badge tone={status.tone}>{status.label}</Badge>
        </div>
      </div>
    </Link>
  );
}
