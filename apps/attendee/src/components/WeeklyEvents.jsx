import Button from '@app/shared/components/Button';
import EventImage from '@app/shared/components/EventImage';
import { formatDateTime } from '@app/shared/lib/format';
import Slider from './Slider';

const WEEK = 7 * 24 * 60 * 60 * 1000;

export default function WeeklyEvents({ events }) {
  const thisWeek = events.filter((event) => new Date(event.dateTime) - new Date() < WEEK);
  if (thisWeek.length === 0) return null;

  return (
    <Slider title="Happening this week">
      {thisWeek.map((event) => (
        <article
          key={event._id}
          className="flex w-72 shrink-0 snap-start flex-col overflow-hidden rounded-lg border border-line bg-surface sm:w-[36rem] sm:flex-row"
        >
          <div className="shrink-0 sm:w-64">
            <EventImage src={event.image} className="sm:aspect-auto sm:h-full" />
          </div>
          <div className="flex flex-1 flex-col items-start gap-1 p-4">
            <h3 className="text-base font-semibold">{event.title}</h3>
            <p className="text-sm font-medium">{formatDateTime(event.dateTime)}</p>
            <p className="text-sm text-muted">{event.venue}</p>
            <p className="line-clamp-2 text-sm text-muted">{event.description}</p>
            <div className="mt-auto pt-3">
              <Button variant="secondary" to={`/events/${event._id}`}>
                View event
              </Button>
            </div>
          </div>
        </article>
      ))}
    </Slider>
  );
}
