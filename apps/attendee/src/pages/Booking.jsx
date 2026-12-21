import { useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import Button from '@app/shared/components/Button';
import ConfirmDialog from '@app/shared/components/ConfirmDialog';
import Loadable from '@app/shared/components/Loadable';
import Message from '@app/shared/components/Message';
import Page from '@app/shared/components/Page';
import Section from '@app/shared/components/Section';
import { api } from '@app/shared/lib/api';
import { formatDateTime } from '@app/shared/lib/format';
import { useApi } from '@app/shared/lib/useApi';
import OrderTable from '../components/OrderTable';
import TicketCard from '../components/TicketCard';
import { getBookingStatus } from '../lib/bookings';

function Notice({ booking, isNew }) {
  if (booking.status === 'cancelled') {
    return <Message tone="warning">You cancelled this booking.</Message>;
  }
  if (booking.event.status === 'cancelled') {
    return (
      <Message>The organizer cancelled this event. You can flag them on the event page.</Message>
    );
  }
  return <Message tone="success">{isNew && 'Your tickets are booked. Enjoy the event!'}</Message>;
}

export default function Booking() {
  const { bookingId } = useParams();
  const { state } = useLocation();
  const [cancelling, setCancelling] = useState(false);
  const request = useApi(`/bookings/${bookingId}`);
  const booking = request.data;

  // When the organizer cancels the event, its tickets stop working too.
  const tickets = booking?.tickets.map((ticket) =>
    booking.event.status === 'cancelled' ? { ...ticket, status: 'cancelled' } : ticket,
  );

  const canCancel =
    booking &&
    getBookingStatus(booking).label === 'Confirmed' &&
    tickets.every((ticket) => ticket.status === 'valid');

  const actions = booking && (
    <>
      <Button variant="secondary" to={`/events/${booking.event._id}`}>
        View event
      </Button>
      {canCancel && (
        <Button variant="danger" onClick={() => setCancelling(true)}>
          Cancel booking
        </Button>
      )}
    </>
  );

  return (
    <Page
      title={booking?.event.title ?? 'Booking'}
      subtitle={booking && `${formatDateTime(booking.event.dateTime)} · ${booking.event.venue}`}
      backTo="/bookings"
      backLabel="My bookings"
      actions={actions}
    >
      <Loadable request={request} name="booking">
        {() => (
          <>
            <Notice booking={booking} isNew={state?.isNew} />
            <Section title="Tickets">
              {tickets.some((ticket) => ticket.status === 'valid') && (
                <p className="text-sm text-muted">
                  Show the QR code of each ticket at the entrance.
                </p>
              )}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {tickets.map((ticket, i) => (
                  <TicketCard key={ticket._id} ticket={ticket} number={i + 1} />
                ))}
              </div>
            </Section>
            <Section title="Order" className="max-w-xl">
              <OrderTable items={booking.items} />
            </Section>
          </>
        )}
      </Loadable>

      {cancelling && (
        <ConfirmDialog
          title="Cancel this booking?"
          confirmLabel="Cancel booking"
          cancelLabel="Keep booking"
          onClose={() => setCancelling(false)}
          onConfirm={async () => {
            await api(`/bookings/${bookingId}/cancel`, { method: 'POST' });
            request.reload();
          }}
        >
          Your tickets will stop working and go back on sale. You can’t undo this.
        </ConfirmDialog>
      )}
    </Page>
  );
}
