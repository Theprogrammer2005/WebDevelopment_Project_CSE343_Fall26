import { useState } from 'react';
import Badge from '@app/shared/components/Badge';
import Button from '@app/shared/components/Button';
import Card from '@app/shared/components/Card';
import Field from '@app/shared/components/Field';
import Message from '@app/shared/components/Message';
import { api } from '@app/shared/lib/api';
import { useAction } from '@app/shared/lib/useAction';

// Shows who runs the event. People who booked it can report the organizer once.
export default function FlagOrganizer({ event, onFlagged }) {
  const [open, setOpen] = useState(false);
  const { name, flagCount } = event.organizer;
  const canFlag = event.mine?.hasBooking && !event.mine.hasFlagged;

  const flag = useAction(async (form) => {
    const { reason, details } = Object.fromEntries(new FormData(form));
    await api('/flags', { method: 'POST', body: { event: event._id, reason, details } });
    onFlagged();
  });

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-semibold">Organizer</h2>
        {flagCount > 0 && (
          <Badge tone="danger">
            {flagCount} {flagCount === 1 ? 'flag' : 'flags'}
          </Badge>
        )}
      </div>
      <p className="text-base">{name}</p>

      {event.mine?.hasFlagged && (
        <p className="text-sm text-muted">You flagged this organizer. Thanks for telling us.</p>
      )}

      {canFlag && !open && (
        <Button variant="secondary" className="self-start" onClick={() => setOpen(true)}>
          Flag organizer
        </Button>
      )}

      {canFlag && open && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            flag.run(e.currentTarget);
          }}
          className="flex flex-col gap-4 border-t border-line pt-4"
        >
          <Field label="What went wrong?" as="select" name="reason">
            {event.status === 'cancelled' && (
              <option value="cancelled_without_notice">Cancelled without notice</option>
            )}
            <option value="misrepresentation">The event was not as described</option>
            <option value="other">Something else</option>
          </Field>
          <Field label="Details (optional)" as="textarea" name="details" maxLength={500} />
          <Message>{flag.error}</Message>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" variant="danger" disabled={flag.busy}>
              Flag organizer
            </Button>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Close
            </Button>
          </div>
        </form>
      )}
    </Card>
  );
}
