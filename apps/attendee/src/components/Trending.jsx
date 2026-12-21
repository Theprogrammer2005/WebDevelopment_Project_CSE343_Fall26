import { countSold } from '@app/shared/lib/events';
import EventCard from './EventCard';
import Slider from './Slider';

// The upcoming events that sold the most tickets
export default function Trending({ events }) {
  const popular = events.toSorted((a, b) => countSold(b) - countSold(a)).slice(0, 8);

  return (
    <Slider title="Trending">
      {popular.map((event) => (
        <div key={event._id} className="w-72 shrink-0 snap-start">
          <EventCard event={event} />
        </div>
      ))}
    </Slider>
  );
}
