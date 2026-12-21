import { useEffect, useState } from 'react';
import Button from './Button';

export default function EventFeedback({ eventId, organizerId, authFetch }) {
  const [reviews, setReviews] = useState([]);
  const [average, setAverage] = useState(0);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [flagMessage, setFlagMessage] = useState('');

  async function loadReviews() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/events/${eventId}/reviews`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setReviews(data.reviews);
      setAverage(data.averageRating);
    } catch {
      setError("We couldn't load the comments.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReviews();
  }, [eventId]);

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');
    if (rating < 1 || rating > 5) {
      setFormError('Choose a rating between 1 and 5.');
      return;
    }
    const res = await authFetch(`/api/events/${eventId}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rating, comment }),
    });
    if (!res.ok) {
      setFormError('Could not save your review. Try again.');
      return;
    }
    setComment('');
    loadReviews();
  }

  async function handleFlagOrganizer() {
    setFlagMessage('');
    const res = await authFetch('/api/flags', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        targetUser: organizerId,
        event: eventId,
        reason: 'misrepresentation',
      }),
    });
    const data = await res.json();
    setFlagMessage(data.message || 'Could not flag organizer.');
  }

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-semibold">
          Ratings & comments {reviews.length > 0 && `(${average} / 5)`}
        </h2>
        <Button variant="danger" onClick={handleFlagOrganizer}>
          Flag organizer
        </Button>
      </div>
      {flagMessage && <p className="text-sm text-muted">{flagMessage}</p>}

      <form onSubmit={handleSubmit} className="flex max-w-xl flex-col gap-4 rounded-lg border border-line p-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="rating" className="text-sm font-medium">
            Your rating
          </label>
          <select
            id="rating"
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="h-10 rounded-md border border-line-strong bg-surface px-3 text-base focus-visible:outline-2 focus-visible:outline-accent"
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? 'star' : 'stars'}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="comment" className="text-sm font-medium">
            Comment
          </label>
          <textarea
            id="comment"
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share how the event went"
            aria-invalid={Boolean(formError)}
            className="rounded-md border border-line-strong bg-surface p-3 text-base placeholder:text-muted focus-visible:outline-2 focus-visible:outline-accent aria-invalid:border-danger"
          />
          {formError && <p className="text-sm text-danger">{formError}</p>}
        </div>

        <div>
          <Button type="submit" variant="primary">
            Post review
          </Button>
        </div>
      </form>

      {loading && <p className="text-sm text-muted">Loading comments…</p>}
      {!loading && error && (
        <div className="flex flex-col items-start gap-2">
          <p className="text-sm text-danger">{error}</p>
          <Button variant="secondary" onClick={loadReviews}>
            Try again
          </Button>
        </div>
      )}
      {!loading && !error && reviews.length === 0 && (
        <p className="text-sm text-muted">No comments yet. Be the first to review this event.</p>
      )}
      {!loading && !error && reviews.length > 0 && (
        <div className="flex flex-col gap-4">
          {reviews.map((r) => (
            <article key={r._id} className="rounded-lg border border-line bg-surface p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold">{r.attendee?.name || 'Attendee'}</h3>
                <span className="text-sm font-medium tabular-nums">{r.rating} / 5</span>
              </div>
              {r.comment && <p className="mt-1 text-base">{r.comment}</p>}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}