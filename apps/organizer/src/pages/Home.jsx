import { useState } from 'react';
import Button from '@app/shared/components/Button';
import ConfirmDialog from '@app/shared/components/ConfirmDialog';
import EmptyState from '@app/shared/components/EmptyState';
import Loadable from '@app/shared/components/Loadable';
import Page from '@app/shared/components/Page';
import { api } from '@app/shared/lib/api';
import { useApi } from '@app/shared/lib/useApi';
import EventDetails from '../components/EventDetails';

export default function Home() {
  const request = useApi('/events/mine');
  const [eventToCancel, setEventToCancel] = useState(null);

  return (
    <Page
      title="My events"
      subtitle="Manage your events, ticket types and attendees."
      actions={<Button to="/events/new">Create event</Button>}
    >
      <Loadable request={request} name="events">
        {(events) =>
          events.length === 0 ? (
            <EmptyState
              title="No events yet"
              text="Create your first event to start selling tickets."
              action={<Button to="/events/new">Create event</Button>}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {events.map((event) => (
                <EventDetails
                  key={event._id}
                  event={event}
                  onCancel={() => setEventToCancel(event)}
                />
              ))}
            </div>
          )
        }
      </Loadable>

      {eventToCancel && (
        <ConfirmDialog
          title="Cancel this event?"
          confirmLabel="Cancel event"
          cancelLabel="Keep event"
          onClose={() => setEventToCancel(null)}
          onConfirm={async () => {
            await api(`/events/${eventToCancel._id}/cancel`, { method: 'POST' });
            request.reload();
          }}
        >
          Ticket sales for “{eventToCancel.title}” will stop and all tickets will stop working. You
          can’t undo this.
        </ConfirmDialog>
      )}
    </Page>
  );
}
