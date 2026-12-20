import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader';

const INPUT_CLASS =
  'h-10 rounded-md border border-line-strong bg-surface px-3 text-base placeholder:text-muted focus-visible:outline-2 focus-visible:outline-accent';

const PRIMARY =
  'inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md border border-ink bg-ink px-4 text-sm font-medium whitespace-nowrap text-white hover:border-ink-hover hover:bg-ink-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

const SECONDARY =
  'inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md border border-line-strong bg-surface px-4 text-sm font-medium whitespace-nowrap text-ink hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

export default function AddEvent({onAdd}) {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    genre: '',
    price: '',
    date: '',
    tickets: '',
  });

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newEvent = {
      id: crypto.randomUUID(),
      title: form.title.trim(),
      genre: form.genre.trim(),
      price: Number(form.price) || 0,
      date: new Date(form.date).toISOString(),
      tickets: Number(form.tickets) || 0,
    };

    onAdd(newEvent);
    navigate('/organizer/dashboard');
  };

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-8 sm:px-6">
      <PageHeader
        title="Create event"
        subtitle="Fill in the event details."
      />

      <form
        onSubmit={handleSubmit}
        className="flex max-w-xl flex-col gap-4"
      >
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
            Save event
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