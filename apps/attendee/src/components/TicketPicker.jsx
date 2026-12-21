import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MAX_TICKETS_PER_BOOKING } from '@app/shared';
import Button from '@app/shared/components/Button';
import Card from '@app/shared/components/Card';
import Field from '@app/shared/components/Field';
import { countRemaining, hasStarted } from '@app/shared/lib/events';
import { formatPrice } from '@app/shared/lib/format';

function getClosedText(event) {
  if (event.status === 'cancelled') return 'The organizer cancelled this event.';
  if (hasStarted(event)) return 'This event has started, so tickets are no longer sold.';
  if (countRemaining(event) === 0) return 'All tickets are sold.';
  return null;
}

// Chooses how many tickets of each type to book, then opens the checkout.
export default function TicketPicker({ event }) {
  const navigate = useNavigate();
  const [quantities, setQuantities] = useState({});

  const closedText = getClosedText(event);
  const chosen = Object.entries(quantities).filter(([, quantity]) => quantity > 0);
  const count = chosen.reduce((sum, [, quantity]) => sum + quantity, 0);
  const total = event.ticketTypes.reduce(
    (sum, type) => sum + type.price * (quantities[type._id] ?? 0),
    0,
  );
  const tooMany = count > MAX_TICKETS_PER_BOOKING;

  return (
    <Card className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold">Tickets</h2>

      {event.ticketTypes.map((type) => (
        <div key={type._id} className="flex items-end justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold">{type.name}</h3>
            <p className="text-sm font-medium">{formatPrice(type.price)}</p>
            {!closedText && (
              <p className="text-sm text-muted">
                {type.remaining === 0 ? 'Sold out' : `${type.remaining} left`}
              </p>
            )}
          </div>
          {!closedText && type.remaining > 0 && (
            <Field
              label="Quantity"
              as="select"
              aria-label={`Quantity of ${type.name} tickets`}
              className="w-24"
              value={quantities[type._id] ?? 0}
              onChange={(e) => setQuantities({ ...quantities, [type._id]: Number(e.target.value) })}
            >
              {Array.from(
                { length: Math.min(type.remaining, MAX_TICKETS_PER_BOOKING) + 1 },
                (_, n) => (
                  <option key={n}>{n}</option>
                ),
              )}
            </Field>
          )}
        </div>
      ))}

      {closedText ? (
        <p className="border-t border-line pt-4 text-sm text-muted">{closedText}</p>
      ) : (
        <>
          <p className="flex justify-between border-t border-line pt-4 text-base font-semibold">
            <span>Total</span>
            <span className="tabular-nums">{count > 0 ? formatPrice(total) : '–'}</span>
          </p>
          {tooMany && (
            <p className="text-sm text-danger">
              You can book up to {MAX_TICKETS_PER_BOOKING} tickets at a time.
            </p>
          )}
          <Button
            disabled={count === 0 || tooMany}
            onClick={() => navigate(`/events/${event._id}/checkout?${new URLSearchParams(chosen)}`)}
          >
            Continue to checkout
          </Button>
        </>
      )}
    </Card>
  );
}
