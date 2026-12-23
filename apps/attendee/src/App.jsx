import { Route, Routes } from 'react-router-dom';
import AuthPage from '@app/shared/components/AuthPage';
import Layout from '@app/shared/components/Layout';
import NotFound from '@app/shared/components/NotFound';
import RequireAuth from '@app/shared/components/RequireAuth';
import Booking from './pages/Booking';
import Bookings from './pages/Bookings';
import Checkout from './pages/Checkout';
import Event from './pages/Event';
import Events from './pages/Events';
import Home from './pages/Home';
import SummaryDemo from './pages/SummaryDemo';

const LINKS = [
  { to: '/events', label: 'Events' },
  { to: '/bookings', label: 'My bookings' },
];

const ORGANIZER_SITE = {
  href: import.meta.env.DEV ? 'http://localhost:5174/organizer/' : '/organizer/',
  label: 'Organize an event',
};

const AUTH_TEXT = 'Book tickets, rate events and leave comments.';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout links={LINKS} otherSite={ORGANIZER_SITE} />}>
        <Route index element={<Home />} />
        <Route path="events" element={<Events />} />
        <Route path="events/:eventId" element={<Event />} />
        <Route path="events/:eventId/summary" element={<SummaryDemo />} />
        <Route path="login" element={<AuthPage key="login" subtitle={AUTH_TEXT} />} />
        <Route path="register" element={<AuthPage key="register" isNew subtitle={AUTH_TEXT} />} />
        <Route element={<RequireAuth />}>
          <Route path="events/:eventId/checkout" element={<Checkout />} />
          <Route path="bookings" element={<Bookings />} />
          <Route path="bookings/:bookingId" element={<Booking />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
