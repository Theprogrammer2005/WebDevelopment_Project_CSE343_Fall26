import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import Button from '../components/Button';
import { getTotalCapacity } from '../lib/format';
import { validateEventForm } from '../lib/validation';

const INPUT_CLASS =
  'h-10 rounded-md border border-line-strong bg-surface px-3 text-base placeholder:text-muted focus-visible:outline-2 focus-visible:outline-accent aria-invalid:border-danger';

const TEXTAREA_CLASS =
  'min-h-24 rounded-md border border-line-strong bg-surface px-3 py-2 text-base placeholder:text-muted focus-visible:outline-2 focus-visible:outline-accent aria-invalid:border-danger';

const CATEGORIES = [
  'Technology',
  'Music',
  'Sports',
  'Art',
  'Business',
  'Education',
  'Other',
];

const emptyTicket = () => ({
  id: crypto.randomUUID(),
  name: '',
  price: '',
  quantity: '',
});

export default function AddEvent({ onAdd }) {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    dateTime: '',
    venue: '',
    image: '',
    ticketTypes: [emptyTicket()],
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const updateTicket = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      ticketTypes: prev.ticketTypes.map((ticket, i) =>
        i === index ? { ...ticket, [field]: value } : ticket,
      ),
    }));
  };

  const addTicket = () => {
    setForm((prev) => ({
      ...prev,
      ticketTypes: [...prev.ticketTypes, emptyTicket()],
    }));
  };

  const removeTicket = (index) => {
    setForm((prev) => ({
      ...prev,
      ticketTypes: prev.ticketTypes.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const result = validateEventForm(form);
    setErrors(result.errors);
    if (!result.valid) return;

    setSubmitting(true);

    const newEvent = {
      id: crypto.randomUUID(),
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      dateTime: new Date(form.dateTime).toISOString(),
      venue: form.venue.trim(),
      image: form.image.trim(),
      status: 'Published',
      ticketTypes: form.ticketTypes.map((ticket) => ({
        id: ticket.id || crypto.randomUUID(),
        name: ticket.name.trim(),
        price: Number(ticket.price),
        quantity: Number(ticket.quantity),
      })),
    };

    onAdd(newEvent);
    navigate('/organizer/dashboard');
  };

  const totalCapacity = getTotalCapacity(form.ticketTypes);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-8 sm:px-6">
      <PageHeader
        title="Create event"
        subtitle="Fill in the event details and define ticket types."
        backTo="/organizer/dashboard"
      />

      <form onSubmit={handleSubmit} noValidate className="flex max-w-xl flex-col gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="title" className="text-sm font-medium">
            Event title
          </label>
          <input
            id="title"
            type="text"
            value={form.title}
            onChange={(e) => handleChange('title', e.target.value)}
            placeholder="e.g. Tech Conference 2026"
            aria-invalid={Boolean(errors.title)}
            className={INPUT_CLASS}
          />
          {errors.title && <p className="text-sm text-danger">{errors.title}</p>}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="description" className="text-sm font-medium">
            Description
          </label>
          <textarea
            id="description"
            value={form.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="What is the event about?"
            aria-invalid={Boolean(errors.description)}
            className={TEXTAREA_CLASS}
          />
          {errors.description && (
            <p className="text-sm text-danger">{errors.description}</p>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="category" className="text-sm font-medium">
            Category
          </label>
          <select
            id="category"
            value={form.category}
            onChange={(e) => handleChange('category', e.target.value)}
            aria-invalid={Boolean(errors.category)}
            className={INPUT_CLASS}
          >
            <option value="">Select a category</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="text-sm text-danger">{errors.category}</p>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="dateTime" className="text-sm font-medium">
            Date and time
          </label>
          <input
            id="dateTime"
            type="datetime-local"
            value={form.dateTime}
            onChange={(e) => handleChange('dateTime', e.target.value)}
            aria-invalid={Boolean(errors.dateTime)}
            className={INPUT_CLASS}
          />
          {errors.dateTime && (
            <p className="text-sm text-danger">{errors.dateTime}</p>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="venue" className="text-sm font-medium">
            Venue
          </label>
          <input
            id="venue"
            type="text"
            value={form.venue}
            onChange={(e) => handleChange('venue', e.target.value)}
            placeholder="e.g. Cairo Convention Center"
            aria-invalid={Boolean(errors.venue)}
            className={INPUT_CLASS}
          />
          {errors.venue && <p className="text-sm text-danger">{errors.venue}</p>}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="image" className="text-sm font-medium">
            Image URL
          </label>
          <input
            id="image"
            type="url"
            value={form.image}
            onChange={(e) => handleChange('image', e.target.value)}
            placeholder="https://example.com/event.jpg"
            aria-invalid={Boolean(errors.image)}
            className={INPUT_CLASS}
          />
          {errors.image && <p className="text-sm text-danger">{errors.image}</p>}
        </div>

        <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-4">
          <h2 className="text-xl font-semibold">Ticket types</h2>

          <div className="flex flex-col gap-4">
            {form.ticketTypes.map((ticket, index) => (
              <div
                key={ticket.id}
                className="flex flex-col gap-4 sm:flex-row sm:items-end"
              >
                <div className="flex flex-1 flex-col gap-1">
                  <label
                    htmlFor={`ticket-name-${ticket.id}`}
                    className="text-sm font-medium"
                  >
                    Name
                  </label>
                  <input
                    id={`ticket-name-${ticket.id}`}
                    type="text"
                    value={ticket.name}
                    onChange={(e) => updateTicket(index, 'name', e.target.value)}
                    placeholder="e.g. General"
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="flex flex-col gap-1 sm:w-32">
                  <label
                    htmlFor={`ticket-price-${ticket.id}`}
                    className="text-sm font-medium"
                  >
                    Price (EGP)
                  </label>
                  <input
                    id={`ticket-price-${ticket.id}`}
                    type="number"
                    min="0"
                    step="1"
                    value={ticket.price}
                    onChange={(e) => updateTicket(index, 'price', e.target.value)}
                    placeholder="0"
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="flex flex-col gap-1 sm:w-32">
                  <label
                    htmlFor={`ticket-qty-${ticket.id}`}
                    className="text-sm font-medium"
                  >
                    Quantity
                  </label>
                  <input
                    id={`ticket-qty-${ticket.id}`}
                    type="number"
                    min="1"
                    step="1"
                    value={ticket.quantity}
                    onChange={(e) =>
                      updateTicket(index, 'quantity', e.target.value)
                    }
                    placeholder="1"
                    className={INPUT_CLASS}
                  />
                </div>

                <Button
                  variant="secondary"
                  onClick={() => removeTicket(index)}
                  aria-label={`Remove ticket type ${ticket.name || index + 1}`}
                >
                  Remove
                </Button>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button variant="secondary" onClick={addTicket}>
              Add ticket type
            </Button>
            <p className="text-sm text-muted">
              Total capacity: {totalCapacity}{' '}
              {totalCapacity === 1 ? 'ticket' : 'tickets'}
            </p>
          </div>

          {errors.ticketTypes && (
            <p className="text-sm text-danger">{errors.ticketTypes}</p>
          )}
        </section>

        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Saving…' : 'Publish event'}
          </Button>
          <Button
            variant="secondary"
            onClick={() => navigate('/organizer/dashboard')}
            disabled={submitting}
          >
            Cancel
          </Button>
        </div>
      </form>
    </main>
  );
}