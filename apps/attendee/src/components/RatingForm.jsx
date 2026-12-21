import { useState } from 'react';
import Button from '@app/shared/components/Button';
import Field from '@app/shared/components/Field';
import Message from '@app/shared/components/Message';
import { api } from '@app/shared/lib/api';
import { useAction } from '@app/shared/lib/useAction';

export default function RatingForm({ event, onRated }) {
  const [rating, setRating] = useState(event.mine.rating ?? 5);
  const [saved, setSaved] = useState(false);

  const save = useAction(async () => {
    setSaved(false);
    await api(`/events/${event._id}/rating`, { method: 'PUT', body: { rating } });
    setSaved(true);
    onRated();
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save.run();
      }}
      className="flex flex-col gap-4"
    >
      <div className="flex items-end gap-2">
        <Field
          label="Your rating"
          as="select"
          className="w-32"
          value={rating}
          onChange={(e) => setRating(Number(e.target.value))}
        >
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {n} {n === 1 ? 'star' : 'stars'}
            </option>
          ))}
        </Field>
        <Button type="submit" variant="secondary" disabled={save.busy}>
          {event.mine.rating ? 'Update rating' : 'Save rating'}
        </Button>
      </div>
      <Message tone={save.error ? 'danger' : 'success'}>
        {save.error || (saved && 'Rating saved.')}
      </Message>
    </form>
  );
}
