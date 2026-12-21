import { useSearchParams } from 'react-router-dom';
import Button from '@app/shared/components/Button';
import EmptyState from '@app/shared/components/EmptyState';
import Loadable from '@app/shared/components/Loadable';
import Page from '@app/shared/components/Page';
import { useApi } from '@app/shared/lib/useApi';
import EventCard from '../components/EventCard';
import SearchBar from '../components/Searchbar';

// Turns the chosen days into exact times: from the start of the first day to the end of the last.
function toQuery(params) {
  const query = new URLSearchParams(params);
  const from = new Date(`${params.get('from')}T00:00`);
  const to = new Date(`${params.get('to')}T23:59:59`);
  if (!isNaN(from)) query.set('from', from.toISOString());
  if (!isNaN(to)) query.set('to', to.toISOString());
  return query;
}

export default function Events() {
  const [params] = useSearchParams();
  const request = useApi(`/events?${toQuery(params)}`);

  return (
    <Page title="Events" subtitle="Search by name or venue, or filter by category and date.">
      <SearchBar />
      <Loadable request={request} name="events">
        {(events) =>
          events.length === 0 ? (
            <EmptyState
              title="No events match your search"
              text="Try another word, category or date."
              action={
                <Button variant="secondary" to="/events">
                  Show all events
                </Button>
              }
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {events.map((event) => (
                <EventCard key={event._id} event={event} />
              ))}
            </div>
          )
        }
      </Loadable>
    </Page>
  );
}
