import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import AddEvent from './pages/AddEvent';
import EditEvent from './pages/EditEvent';

const initialEvents = [
  {
    id: '1',
    title: 'Tech Conference 2026',
    description: 'Annual conference on software, AI, and product design.',
    category: 'Technology',
    dateTime: '2026-12-01T18:00:00Z',
    venue: 'Cairo Convention Center',
    image: '',
    status: 'Published',
    ticketTypes: [
      { id: 't1', name: 'General', price: 100, quantity: 200 },
      { id: 't2', name: 'VIP', price: 300, quantity: 50 },
    ],
  },
];

export default function App() {
  const [events, setEvents] = useState(initialEvents);

  const addEvent = (newEvent) => {
    setEvents((prev) => [...prev, newEvent]);
  };

  const updateEvent = (id, updated) => {
    setEvents((prev) =>
      prev.map((event) =>
        event.id === id ? { ...event, ...updated } : event,
      ),
    );
  };

  const cancelEvent = (id) => {
    setEvents((prev) =>
      prev.map((event) =>
        event.id === id ? { ...event, status: 'Cancelled' } : event,
      ),
    );
  };

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/organizer/dashboard" replace />} />
      <Route
        path="/organizer/dashboard"
        element={<Home events={events} onCancelEvent={cancelEvent} />}
      />
      <Route
        path="/organizer/events/new"
        element={<AddEvent onAdd={addEvent} />}
      />
      <Route
        path="/organizer/events/:id/edit"
        element={<EditEvent events={events} onUpdate={updateEvent} />}
      />
      <Route path="*" element={<Navigate to="/organizer/dashboard" replace />} />
    </Routes>
  );
}