import Button from '@app/shared/components/Button';
import EmptyState from '@app/shared/components/EmptyState';
import Loadable from '@app/shared/components/Loadable';
import Page from '@app/shared/components/Page';
import { useApi } from '@app/shared/lib/useApi';
import BookingCard from '../components/BookingCard';

export default function Bookings() {
  const request = useApi('/bookings');

  return (
    <Page title="My bookings" subtitle="Open a booking to see its tickets or cancel it.">
      <Loadable request={request} name="bookings">
        {(bookings) =>
          bookings.length === 0 ? (
            <EmptyState
              title="No bookings yet"
              text="Your tickets will show up here."
              action={<Button to="/events">Browse events</Button>}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {bookings.map((booking) => (
                <BookingCard key={booking._id} booking={booking} />
              ))}
            </div>
          )
        }
      </Loadable>
    </Page>
  );
}
