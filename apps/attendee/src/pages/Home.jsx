import EmptyState from '@app/shared/components/EmptyState';
import Loadable from '@app/shared/components/Loadable';
import Page from '@app/shared/components/Page';
import { useApi } from '@app/shared/lib/useApi';
import EventList from '../components/EventList';
import SearchBar from '../components/Searchbar';
import Trending from '../components/Trending';
import WeeklyEvents from '../components/WeeklyEvents';

export default function Home() {
  const request = useApi('/events');

  return (
    <Page title="Find your next event" subtitle="Concerts, matches, talks and more near you.">
      <SearchBar />
      <Loadable request={request} name="events">
        {(events) =>
          events.length === 0 ? (
            <EmptyState title="No upcoming events" text="New events will show up here." />
          ) : (
            <>
              <Trending events={events} />
              <WeeklyEvents events={events} />
              <div className="grid gap-10 lg:grid-cols-2">
                <EventList
                  title="Concerts"
                  category="Music"
                  events={events}
                  seeAllText="See all concerts"
                />
                <EventList
                  title="Sports"
                  category="Sports"
                  events={events}
                  seeAllText="See all sports"
                />
              </div>
            </>
          )
        }
      </Loadable>
    </Page>
  );
}
