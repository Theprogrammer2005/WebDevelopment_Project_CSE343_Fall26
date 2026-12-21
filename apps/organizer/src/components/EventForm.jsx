import { useState } from 'react';
import { CATEGORIES } from '@app/shared';
import Button from '@app/shared/components/Button';
import EventImage from '@app/shared/components/EventImage';
import Field from '@app/shared/components/Field';
import Message from '@app/shared/components/Message';
import { countTickets } from '@app/shared/lib/events';
import { toDateTimeLocal } from '@app/shared/lib/format';
import { useAction } from '@app/shared/lib/useAction';
import { validateEventForm } from '../lib/validation';
import TicketTypeRow from './TicketTypeRow';

const EMPTY_EVENT = {
  title: '',
  description: '',
  category: '',
  dateTime: '',
  venue: '',
  image: '',
  ticketTypes: [{ name: '', price: '', quantity: '' }],
};

// The form of the create and edit pages. onSave receives the event to send to the API.
export default function EventForm({ event = EMPTY_EVENT, saveLabel, onSave }) {
  const [form, setForm] = useState({
    ...event,
    dateTime: toDateTimeLocal(event.dateTime),
    ticketTypes: event.ticketTypes.map((type) => ({
      ...type,
      sold: type._id ? type.quantity - type.remaining : 0,
    })),
  });
  const [result, setResult] = useState({ errors: {}, ticketRowErrors: [], valid: true });
  const { errors, ticketRowErrors } = result;

  const save = useAction(() =>
    onSave({
      ...form,
      dateTime: new Date(form.dateTime).toISOString(),
      ticketTypes: form.ticketTypes.map(({ _id, name, price, quantity }) => ({
        _id,
        name,
        price: Number(price),
        quantity: Number(quantity),
      })),
    }),
  );

  function handleSubmit(e) {
    e.preventDefault();
    const newResult = validateEventForm(form);
    setResult(newResult);
    if (newResult.valid) save.run();
  }

  const change = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));
  const field = (name) => ({
    name,
    value: form[name],
    error: errors[name],
    onChange: (e) => change(name, e.target.value),
  });

  const { ticketTypes } = form;
  const capacity = countTickets({
    ticketTypes: ticketTypes.map((type) => ({ quantity: Number(type.quantity) })),
  });

  return (
    <form onSubmit={handleSubmit} noValidate className="flex max-w-xl flex-col gap-4">
      <Field
        label="Event title"
        maxLength={120}
        placeholder="e.g. Tech Conference 2026"
        {...field('title')}
      />
      <Field
        label="Description"
        as="textarea"
        maxLength={3000}
        placeholder="What is the event about?"
        {...field('description')}
      />
      <Field label="Category" as="select" {...field('category')}>
        <option value="">Select a category</option>
        {CATEGORIES.map((category) => (
          <option key={category}>{category}</option>
        ))}
      </Field>
      <Field label="Date and time" type="datetime-local" {...field('dateTime')} />
      <Field
        label="Venue"
        maxLength={160}
        placeholder="e.g. Cairo Convention Center"
        {...field('venue')}
      />
      <Field
        label="Image URL (optional)"
        type="url"
        placeholder="https://example.com/event.jpg"
        {...field('image')}
      />
      {form.image && <EventImage src={form.image} className="rounded-lg" />}

      <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-4">
        <h2 className="text-xl font-semibold">Ticket types</h2>

        {ticketTypes.map((type, index) => (
          <TicketTypeRow
            key={index}
            type={type}
            errors={ticketRowErrors[index]}
            onChange={(changes) =>
              change(
                'ticketTypes',
                ticketTypes.map((other, i) => (i === index ? { ...other, ...changes } : other)),
              )
            }
            onRemove={() => {
              setResult({
                ...result,
                ticketRowErrors: ticketRowErrors.filter((_, i) => i !== index),
              });
              change(
                'ticketTypes',
                ticketTypes.filter((_, i) => i !== index),
              );
            }}
          />
        ))}
        {errors.ticketTypes && <p className="text-sm text-danger">{errors.ticketTypes}</p>}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button
            variant="secondary"
            onClick={() =>
              change('ticketTypes', [...ticketTypes, { name: '', price: '', quantity: '' }])
            }
          >
            Add ticket type
          </Button>
          <p className="text-sm text-muted">
            Total capacity: {capacity} {capacity === 1 ? 'ticket' : 'tickets'}
          </p>
        </div>
      </section>

      <Message>
        {save.error || (!result.valid && 'Fix the fields marked in red, then try again.')}
      </Message>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={save.busy}>
          {save.busy ? 'Saving…' : saveLabel}
        </Button>
        <Button variant="secondary" to="/">
          Go back
        </Button>
      </div>
    </form>
  );
}
