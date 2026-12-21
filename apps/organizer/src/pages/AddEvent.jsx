import { useNavigate } from 'react-router-dom';
import Page from '@app/shared/components/Page';
import { api } from '@app/shared/lib/api';
import EventForm from '../components/EventForm';

export default function AddEvent() {
  const navigate = useNavigate();

  async function createEvent(body) {
    await api('/events', { method: 'POST', body });
    navigate('/');
  }

  return (
    <Page
      title="Create event"
      subtitle="Fill in the event details and define ticket types."
      backTo="/"
      backLabel="My events"
    >
      <EventForm saveLabel="Publish event" onSave={createEvent} />
    </Page>
  );
}
