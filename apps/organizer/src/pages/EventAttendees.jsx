import { useParams } from 'react-router-dom';
import Badge from '@app/shared/components/Badge';
import Button from '@app/shared/components/Button';
import Card from '@app/shared/components/Card';
import EmptyState from '@app/shared/components/EmptyState';
import Loadable from '@app/shared/components/Loadable';
import Page from '@app/shared/components/Page';
import Section from '@app/shared/components/Section';
import { countSold, countTickets, getEventStatus, hasStarted } from '@app/shared/lib/events';
import { formatDateTime, formatPrice } from '@app/shared/lib/format';
import { useApi } from '@app/shared/lib/useApi';
import AttendeeList from '../components/AttendeeList';
import BookingTable from '../components/BookingTable';
import QrCheckIn from '../components/QrCheckIn';

function Stat({ label, value }) {
  return (
    <Card className="flex items-baseline justify-between sm:block">
      <p className="text-sm text-muted">{label}</p>
      <p className="text-xl font-semibold tabular-nums">{value}</p>
    </Card>
  );
}

export default function EventAttendees() {
  const { eventId } = useParams();
  const attendees = useApi(`/events/${eventId}/attendees`);
  const bookings = useApi(`/events/${eventId}/bookings`);
  const event = attendees.data?.event;
  const status = event && getEventStatus(event);

  return (
    <Page
      title={event?.title ?? 'Attendees'}
      subtitle={event && `${formatDateTime(event.dateTime)} · ${event.venue}`}
      backTo="/"
      backLabel="My events"
      actions={
        event?.status === 'published' &&
        !hasStarted(event) && (
          <Button variant="secondary" to={`/events/${eventId}/edit`}>
            Edit event
          </Button>
        )
      }
    >
      <Loadable request={attendees} name="attendees">
        {({ tickets }) => (
          <>
            <div className="flex flex-col gap-4">
              <Badge tone={status.tone}>{status.label}</Badge>
              <div className="grid gap-4 sm:grid-cols-3">
                <Stat
                  label="Tickets sold"
                  value={`${countSold(event)} of ${countTickets(event)}`}
                />
                <Stat
                  label="Checked in"
                  value={`${tickets.filter((t) => t.status === 'checked_in').length} of ${tickets.length}`}
                />
                <Stat
                  label="Sales"
                  value={formatPrice(
                    (bookings.data ?? [])
                      .filter((booking) => booking.status === 'confirmed')
                      .reduce((sum, booking) => sum + booking.total, 0),
                  )}
                />
              </div>
            </div>

            {event.status === 'published' && (
              <QrCheckIn eventId={eventId} onCheckedIn={attendees.reload} />
            )}

            <Section title="Attendees">
              {tickets.length === 0 ? (
                <EmptyState title="No attendees yet" text="People who book will show up here." />
              ) : (
                <AttendeeList event={event} tickets={tickets} onChange={attendees.reload} />
              )}
            </Section>
          </>
        )}
      </Loadable>

      <Section title="Bookings">
        <Loadable request={bookings} name="bookings">
          {(list) =>
            list.length === 0 ? (
              <EmptyState title="No bookings yet" text="New bookings will show up here." />
            ) : (
              <BookingTable bookings={list} />
            )
          }
        </Loadable>
      </Section>
    </Page>
  );
}
