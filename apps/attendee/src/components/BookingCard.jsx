import { Link } from 'react-router-dom';
import Badge from '@app/shared/components/Badge';
import EventImage from '@app/shared/components/EventImage';
import { formatDateTime, formatPrice } from '@app/shared/lib/format';
import { getBookingStatus } from '../lib/bookings';

export default function BookingCard({ booking }) {
  const { event } = booking;
  const status = getBookingStatus(booking);
  const count = booking.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Link
      to={`/bookings/${booking._id}`}
      className="flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface hover:border-line-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <EventImage src={event.image} />
      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="text-base font-semibold">{event.title}</h3>
        <p className="text-sm text-muted">{formatDateTime(event.dateTime)}</p>
        <p className="text-sm text-muted">{event.venue}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
          <p className="text-sm font-medium">
            {count} {count === 1 ? 'ticket' : 'tickets'} · {formatPrice(booking.total)}
          </p>
          <Badge tone={status.tone}>{status.label}</Badge>
        </div>
      </div>
    </Link>
  );
}
