import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import EventDetails from '../components/EventDetails';
import Button from '../components/Button';

export default function Home({ events = [], onCancelEvent = () => {} }) {
  const navigate = useNavigate();
  const [eventToCancel, setEventToCancel] = useState(null);

  const addEvent = () => navigate('/organizer/events/new');
  const editEvent = (id) => navigate(`/organizer/events/${id}/edit`);

  const confirmCancel = () => {
    if (eventToCancel) onCancelEvent(eventToCancel.id);
    setEventToCancel(null);
  };

  useEffect(() => {
    if (!eventToCancel) return;

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setEventToCancel(null);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [eventToCancel]);

  return (
    <>
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-8 sm:px-6">
        <PageHeader
          title="My events"
          subtitle="Manage your events, ticket types, and capacity."
          actions={<Button onClick={addEvent}>Create event</Button>}
        />

        {events.length === 0 ? (
          <div className="rounded-lg border border-line bg-surface p-8 text-center">
            <p className="text-base font-medium">No events yet</p>
            <p className="mt-1 text-sm text-muted">
              Create your first event to start selling tickets.
            </p>
            <div className="mt-4 flex justify-center">
              <Button onClick={addEvent}>Create event</Button>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {events.map((event) => (
              <EventDetails
                key={event.id}
                event={event}
                onEdit={() => editEvent(event.id)}
                onCancel={() => setEventToCancel(event)}
              />
            ))}
          </div>
        )}
      </main>

      {eventToCancel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-event-title"
            className="w-full max-w-md rounded-lg border border-line bg-surface p-6 shadow-lg"
          >
            <h2 id="cancel-event-title" className="text-xl font-semibold">
              Cancel event
            </h2>
            <p className="mt-2 text-sm text-muted">
              Are you sure you want to cancel “{eventToCancel.title}”? Attendees
              will no longer be able to book tickets.
            </p>

            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <Button
                variant="secondary"
                onClick={() => setEventToCancel(null)}
              >
                Keep event
              </Button>
              <Button variant="danger" onClick={confirmCancel}>
                Cancel event
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}