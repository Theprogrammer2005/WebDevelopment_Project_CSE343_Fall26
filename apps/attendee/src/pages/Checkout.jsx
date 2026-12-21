import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Button from '@app/shared/components/Button';
import EmptyState from '@app/shared/components/EmptyState';
import Loadable from '@app/shared/components/Loadable';
import Message from '@app/shared/components/Message';
import Page from '@app/shared/components/Page';
import { api } from '@app/shared/lib/api';
import { formatDateTime } from '@app/shared/lib/format';
import { useAction } from '@app/shared/lib/useAction';
import { useApi } from '@app/shared/lib/useApi';
import OrderTable from '../components/OrderTable';

// The chosen tickets are in the URL: /events/:eventId/checkout?<ticketTypeId>=<quantity>
export default function Checkout() {
  const { eventId } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const request = useApi(`/events/${eventId}`);
  const eventPath = `/events/${eventId}`;

  const items = (request.data?.ticketTypes ?? [])
    .map(({ _id, name, price }) => ({
      ticketTypeId: _id,
      name,
      price,
      quantity: Number(params.get(_id)),
    }))
    .filter((item) => item.quantity > 0);

  const book = useAction(async () => {
    const booking = await api(`${eventPath}/bookings`, {
      method: 'POST',
      body: { items: items.map(({ ticketTypeId, quantity }) => ({ ticketTypeId, quantity })) },
    });
    navigate(`/bookings/${booking._id}`, { replace: true, state: { isNew: true } });
  });

  return (
    <Page title="Checkout" backTo={eventPath} backLabel="Back to the event">
      <Loadable request={request} name="event">
        {(event) =>
          items.length === 0 ? (
            <EmptyState
              title="No tickets chosen"
              text="Choose your tickets on the event page first."
              action={<Button to={eventPath}>Choose tickets</Button>}
            />
          ) : (
            <div className="flex max-w-xl flex-col gap-4">
              <div>
                <h2 className="text-xl font-semibold">{event.title}</h2>
                <p className="text-sm text-muted">
                  {formatDateTime(event.dateTime)} · {event.venue}
                </p>
              </div>
              <OrderTable items={items} />
              <Message tone="warning">This is a simulated checkout. No payment is taken.</Message>
              <Message>{book.error}</Message>
              <Button className="self-start" onClick={book.run} disabled={book.busy}>
                {book.busy ? 'Booking…' : 'Confirm booking'}
              </Button>
            </div>
          )
        }
      </Loadable>
    </Page>
  );
}
