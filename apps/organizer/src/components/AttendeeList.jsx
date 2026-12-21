import { useState } from 'react';
import Badge from '@app/shared/components/Badge';
import Button from '@app/shared/components/Button';
import ConfirmDialog from '@app/shared/components/ConfirmDialog';
import Message from '@app/shared/components/Message';
import { api } from '@app/shared/lib/api';
import { hasStarted } from '@app/shared/lib/events';
import { formatTime } from '@app/shared/lib/format';
import { useAction } from '@app/shared/lib/useAction';

// One row per ticket. The rows wrap on phones, so the buttons stay in reach at the entrance.
export default function AttendeeList({ event, tickets, onChange }) {
  const [personToFlag, setPersonToFlag] = useState(null);

  const checkIn = useAction(async (ticketId) => {
    await api(`/tickets/${ticketId}/check-in`, { method: 'PATCH' });
    onChange();
  });

  return (
    <>
      <Message>{checkIn.error}</Message>
      <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
        {tickets.map(({ _id, attendee, ticketType, status, checkedInAt, ...flags }) => (
          <li key={_id} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
            <div className="min-w-48 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold">{attendee.name}</h3>
                {flags.attendeeFlags > 0 && (
                  <Badge tone="danger">
                    {flags.attendeeFlags} {flags.attendeeFlags === 1 ? 'flag' : 'flags'}
                  </Badge>
                )}
              </div>
              <p className="text-sm break-words text-muted">{attendee.email}</p>
            </div>

            <div className="flex w-full flex-wrap items-center gap-2 sm:w-72">
              <p className="text-sm font-medium">{ticketType}</p>
              {status === 'checked_in' ? (
                <Badge tone="success">Checked in at {formatTime(checkedInAt)}</Badge>
              ) : (
                <Badge tone="warning">Not checked in</Badge>
              )}
            </div>

            <div className="flex gap-2 empty:hidden sm:w-60 sm:justify-end sm:empty:flex">
              {event.status === 'published' && status === 'valid' && (
                <>
                  <Button
                    variant="secondary"
                    onClick={() => checkIn.run(_id)}
                    disabled={checkIn.busy}
                  >
                    Check in
                  </Button>
                  {hasStarted(event) && (
                    <Button
                      variant="danger"
                      onClick={() => setPersonToFlag(attendee)}
                      disabled={flags.flaggedByMe}
                    >
                      {flags.flaggedByMe ? 'Flagged' : 'Flag no-show'}
                    </Button>
                  )}
                </>
              )}
            </div>
          </li>
        ))}
      </ul>

      {personToFlag && (
        <ConfirmDialog
          title="Flag as a no-show?"
          confirmLabel="Flag no-show"
          cancelLabel="Go back"
          onClose={() => setPersonToFlag(null)}
          onConfirm={async () => {
            const body = { event: event._id, targetUser: personToFlag._id };
            await api('/flags', { method: 'POST', body });
            onChange();
          }}
        >
          Other organizers will see that {personToFlag.name} was flagged. You can’t undo this.
        </ConfirmDialog>
      )}
    </>
  );
}
