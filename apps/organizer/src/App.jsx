import { Route, Routes } from 'react-router-dom';
import AuthPage from '@app/shared/components/AuthPage';
import Layout from '@app/shared/components/Layout';
import NotFound from '@app/shared/components/NotFound';
import RequireAuth from '@app/shared/components/RequireAuth';
import AddEvent from './pages/AddEvent';
import EditEvent from './pages/EditEvent';
import EventAttendees from './pages/EventAttendees';
import Home from './pages/Home';

const LINKS = [
  { to: '/', label: 'My events' },
  { to: '/events/new', label: 'Create event' },
];

const ATTENDEE_SITE = {
  href: import.meta.env.DEV ? 'http://localhost:5173/' : '/',
  label: 'Find events to attend',
};

const AUTH_TEXT = 'Create events, sell tickets and check in attendees.';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout label="Organizer" links={LINKS} otherSite={ATTENDEE_SITE} />}>
        <Route path="login" element={<AuthPage key="login" subtitle={AUTH_TEXT} />} />
        <Route path="register" element={<AuthPage key="register" isNew subtitle={AUTH_TEXT} />} />
        <Route element={<RequireAuth />}>
          <Route index element={<Home />} />
          <Route path="events/new" element={<AddEvent />} />
          <Route path="events/:eventId/edit" element={<EditEvent />} />
          <Route path="events/:eventId" element={<EventAttendees />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
