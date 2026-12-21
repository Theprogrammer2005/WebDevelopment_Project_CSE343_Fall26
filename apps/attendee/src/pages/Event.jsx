import { useParams } from 'react-router-dom';
import Badge from '@app/shared/components/Badge';
import EventImage from '@app/shared/components/EventImage';
import Loadable from '@app/shared/components/Loadable';
import Page from '@app/shared/components/Page';
import { getEventStatus } from '@app/shared/lib/events';
import { formatDateTime } from '@app/shared/lib/format';
import { useApi } from '@app/shared/lib/useApi';
import EventFeedback from '../components/EventFeedback';
import FlagOrganizer from '../components/FlagOrganizer';
import TicketPicker from '../components/TicketPicker';

export default function Event() {
  const { eventId } = useParams();
  const request = useApi(`/events/${eventId}`);
  const event = request.data;
  const status = event && getEventStatus(event);

  return (
    <Page
      title={event?.title ?? 'Event'}
      subtitle={event && `${formatDateTime(event.dateTime)} · ${event.venue}`}
      backTo="/events"
      backLabel="All events"
    >
      <Loadable request={request} name="event">
        {() => (
          <div className="grid gap-10 lg:grid-cols-3">
            <div className="flex flex-col gap-4 lg:col-span-2">
              <EventImage src={event.image} className="rounded-lg" />
              <div className="flex flex-wrap gap-2">
                <Badge>{event.category}</Badge>
                <Badge tone={status.tone}>{status.label}</Badge>
              </div>
              <p className="text-base break-words whitespace-pre-line">{event.description}</p>
            </div>

            <aside className="flex flex-col gap-4 lg:row-span-2">
              <TicketPicker event={event} />
              <FlagOrganizer event={event} onFlagged={request.reload} />
            </aside>

            <div className="lg:col-span-2">
              <EventFeedback event={event} onRated={request.reload} />
            </div>
          </div>
        )}
      </Loadable>
    </Page>
  );
}
