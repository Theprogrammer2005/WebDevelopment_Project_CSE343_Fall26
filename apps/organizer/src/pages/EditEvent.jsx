import { useNavigate, useParams } from 'react-router-dom';
import Button from '@app/shared/components/Button';
import EmptyState from '@app/shared/components/EmptyState';
import Loadable from '@app/shared/components/Loadable';
import Page from '@app/shared/components/Page';
import { api } from '@app/shared/lib/api';
import { hasStarted } from '@app/shared/lib/events';
import { useApi } from '@app/shared/lib/useApi';
import EventForm from '../components/EventForm';

export default function EditEvent() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const request = useApi(`/events/${eventId}`);

  async function saveEvent(body) {
    await api(`/events/${eventId}`, { method: 'PUT', body });
    navigate('/');
  }

  return (
    <Page
      title="Edit event"
      subtitle="Update the event details and ticket types."
      backTo="/"
      backLabel="My events"
    >
      <Loadable request={request} name="event">
        {(event) =>
          event.status === 'cancelled' || hasStarted(event) ? (
            <EmptyState
              title="This event can’t be edited"
              text="Events can be edited until they start or are cancelled."
              action={<Button to="/">Go to my events</Button>}
            />
          ) : (
            <EventForm event={event} saveLabel="Save changes" onSave={saveEvent} />
          )
        }
      </Loadable>
    </Page>
  );
}
