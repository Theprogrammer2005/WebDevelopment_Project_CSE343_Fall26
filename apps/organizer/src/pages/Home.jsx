import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import EventDetails from '../components/EventDetails';

const PRIMARY_BUTTON =
  'inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md border border-ink bg-ink px-4 text-sm font-medium whitespace-nowrap text-white hover:border-ink-hover hover:bg-ink-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50';

export default function Home({ events, onDelete }) {
  const navigate = useNavigate();

  const editEvent = (id) => {
    navigate(`/organizer/events/${id}/edit`);
  };

  const addEvent = () => {
    navigate('/organizer/events/new');
  };

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-8 sm:px-6">
      <PageHeader
        title="My events"
        subtitle="Manage your events"
        onAdd={addEvent}
      />

      {events.length === 0 ? (
        <div className="rounded-lg border border-line bg-surface p-8 text-center">
          <p className="text-base font-medium">No events yet</p>
          <p className="mt-1 text-sm text-muted">
            Create your first event to start selling tickets.
          </p>
          <div className="mt-4 flex justify-center">
            <button type="button" onClick={addEvent} className={PRIMARY_BUTTON}>
              Add event
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {events.map((event) => (
            <EventDetails
              key={event.id}
              title={event.title}
              genre={event.genre}
              price={event.price}
              date={event.date}
              tickets={event.tickets}
              onEdit={() => editEvent(event.id)}
              onDelete={() => onDelete(event.id)}
            />
          ))}
        </div>
      )}
    </main>
  );
}