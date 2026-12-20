import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import AddEvent from './pages/AddEvent';
import EditEvent from './pages/EditEvent';

const initialEvents = [
  {
    id: '1',
    title: 'Tech Conference 2026',
    genre: 'Technology',
    price: 100,
    date: '2026-12-01T18:00:00Z',
    tickets: 150,
  },
];

export default function App() {
  const [events, setEvents] = useState(initialEvents);

  const addEvent = (newEvent) => {
    setEvents((prev) => [...prev, newEvent]);
  };

  const deleteEvent = (id) => {
    setEvents((prev) => prev.filter((event) => event.id !== id));
  };

  const updateEvent = (id, updated) => {
    setEvents((prev) =>
      prev.map((event) =>
        event.id === id ? { ...event, ...updated } : event,
      ),
    );
  };

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/organizer/dashboard" replace />} />
      <Route
        path="/organizer/dashboard"
        element={<Home events={events} onDelete={deleteEvent} />}
      />
      <Route
        path="/organizer/events/new"
        element={<AddEvent onAdd={addEvent} />}
      />
      <Route
        path="/organizer/events/:id/edit"
        element={<EditEvent events={events} onUpdate={updateEvent} />}
      />
    </Routes>
  );
}