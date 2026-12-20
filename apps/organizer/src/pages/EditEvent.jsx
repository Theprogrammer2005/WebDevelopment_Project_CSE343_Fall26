import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader';

const INPUT_CLASS =
  'h-10 rounded-md border border-line-strong bg-surface px-3 text-base placeholder:text-muted focus-visible:outline-2 focus-visible:outline-accent';

const PRIMARY =
  'inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md border border-ink bg-ink px-4 text-sm font-medium whitespace-nowrap text-white hover:border-ink-hover hover:bg-ink-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

const SECONDARY =
  'inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md border border-line-strong bg-surface px-4 text-sm font-medium whitespace-nowrap text-ink hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

function toDateTimeLocal(iso) {
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
}

export default function EditEvent({ events, onUpdate }) {
  const navigate = useNavigate();
  const { id } = useParams();

  const existing = events.find((event) => event.id === id);

  const [form, setForm] = useState(() =>
    existing
      ? {
          title: existing.title,
          genre: existing.genre,
          price: String(existing.price),
          date: toDateTimeLocal(existing.date),
          tickets: String(existing.tickets),
        }
      : null,
  );

  if (!existing || !form) {
    return (
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-8 sm:px-6">
        <PageHeader title="Edit event" subtitle="Event not found." />
        <div className="rounded-lg border border-line bg-surface p-8 text-center">
          <p className="text-base font-medium">This event no longer exists.</p>
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={() => navigate('/organizer/dashboard')}
              className={SECONDARY}
            >
              Back to dashboard
            </button>
          </div>
        </div>
      </main>
    );
  }

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const updated = {
      title: form.title.trim(),
      genre: form.genre.trim(),
      price: Number(form.price) || 0,
      date: new Date(form.date).toISOString(),
      tickets: Number(form.tickets) || 0,
    };

    onUpdate(id, updated);
    navigate('/organizer/dashboard');
  };

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-8 sm:px-6">
      <PageHeader
        title="Edit event"
        subtitle={existing.title}
      />

      <form onSubmit={handleSubmit} className="flex max-w-xl flex-col gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="title" className="text-sm font-medium">
            Title
          </label>
          <input
            id="title"
            type="text"
            required
            value={form.title}
            onChange={(e) => handleChange('title', e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="genre" className="text-sm font-medium">
            Genre
          </label>
          <input
            id="genre"
            type="text"
            required
            value={form.genre}
            onChange={(e) => handleChange('genre', e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="price" className="text-sm font-medium">
            Price (EGP)
          </label>
          <input
            id="price"
            type="number"
            min="0"
            required
            value={form.price}
            onChange={(e) => handleChange('price', e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="date" className="text-sm font-medium">
            Date and time
          </label>
          <input
            id="date"
            type="datetime-local"
            required
            value={form.date}
            onChange={(e) => handleChange('date', e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="tickets" className="text-sm font-medium">
            Tickets available
          </label>
          <input
            id="tickets"
            type="number"
            min="1"
            required
            value={form.tickets}
            onChange={(e) => handleChange('tickets', e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="submit" className={PRIMARY}>
            Save changes
          </button>
          <button
            type="button"
            onClick={() => navigate('/organizer/dashboard')}
            className={SECONDARY}
          >
            Cancel
          </button>
        </div>
      </form>
    </main>
  );
}