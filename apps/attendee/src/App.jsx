import { demoId, demoFeedback } from '@app/shared/demoFeedback';
import CommentSummary from './components/CommentSummary';
import { useEffect, useState } from 'react';
import { Route, Routes, useParams } from 'react-router-dom';
import { api } from './lib/api';
import Navbar from "./components/Navbar";               // Start of attendee components
import SearchBar from "./components/Searchbar";
import EventCard from "./components/EventCard";
import WeeklyEvents from "./components/WeeklyEvents";
import EventList from "./components/EventList";
import { concertEvents } from "./data/events";
import { sportsEvents } from "./data/events";           // End of attendee components

function Home() {
  const [apiStatus, setApiStatus] = useState('checking…');

  useEffect(() => {
    api('/health')
      .then((data) => setApiStatus(data.status))
      .catch(() => setApiStatus('unreachable'));
  }, []);

  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-2xl font-bold">Attendee app</h1>
      <p className="mt-2 text-gray-600">Skeleton is running. API status: {apiStatus}</p>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/events/:eventId/summary" element={<SummaryPage />} />
      <Route path="/events/:eventId/attendee" element={<AttendeePage />} />
    </Routes>
  );
}

function SummaryPage() {
  const { eventId } = useParams();
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold sm:text-3xl">Event feedback</h1>
      <section className="flex max-w-xl flex-col gap-4">
        <h2 className="text-xl font-semibold">Attendee comments</h2>
        {import.meta.env.DEV && eventId === demoId && (
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium text-muted">Local demo · 3 sample comments</p>
            {demoFeedback.map((text) => (
              <p key={text} className="rounded-lg border border-line bg-surface p-4 text-base">
                {text}
              </p>
            ))}
          </div>
        )}
        <CommentSummary key={eventId} eventId={eventId} />
      </section>
    </main>
  );
}

function AttendeePage() {
  return (
    <>
      <Navbar />
      <SearchBar />
      <EventCard />
      <WeeklyEvents />
      <EventList
        title="Concerts"
        events={concertEvents}
        seeAllText="see all concerts"
      />
      <EventList
        title="Sports"
        events={sportsEvents}
        seeAllText="See all sports"
      />
    </>
  );
}
