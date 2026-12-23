import Button from '@app/shared/components/Button';
import EventImage from '@app/shared/components/EventImage';
import Section from '@app/shared/components/Section';
import TextLink from '@app/shared/components/TextLink';
import { formatDateTime } from '@app/shared/lib/format';

// The next events of one category, as a short list
export default function EventList({ title, category, events, seeAllText }) {
  const next = events.filter((event) => event.category === category).slice(0, 3);
  if (next.length === 0) return null;

  return (
    <Section
      title={title}
      action={
        <TextLink to={`/events?category=${category}`} className="text-sm">
          {seeAllText}
        </TextLink>
      }
    >
      <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
        {next.map((event) => (
          <li key={event._id} className="flex flex-wrap items-center gap-4 p-4">
            <div className="w-20 shrink-0">
              <EventImage src={event.image} className="rounded-md" />
            </div>
            <div className="min-w-40 flex-1">
              <h3 className="text-base font-semibold">{event.title}</h3>
              <p className="text-sm text-muted">{event.venue}</p>
              <p className="text-sm text-muted">{formatDateTime(event.dateTime)}</p>
            </div>
            <Button variant="secondary" to={`/events/${event._id}`} className="w-full sm:w-auto">
              Tickets
            </Button>
          </li>
        ))}
      </ul>
    </Section>
  );
}
