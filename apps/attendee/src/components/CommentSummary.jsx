import { api } from '@app/shared/lib/api';
import { useState } from 'react';
import Button from '@app/shared/components/Button';

export default function CommentSummary({ eventId }) {
  const [state, setState] = useState({});
  const { loading, error, data } = state.id === eventId ? state : {};

  async function load() {
    setState({ id: eventId, loading: true });
    try {
      const result = await api('/events/' + encodeURIComponent(eventId) + '/comments/summary', {
        method: 'POST',
      });
      setState({ id: eventId, data: result });
    } catch (err) {
      setState({ id: eventId, error: err.message || 'Check your connection and try again.' });
    }
  }

  return (
    <article className="overflow-hidden rounded-lg border border-line bg-surface">
      <div className="flex flex-col gap-4 p-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-base font-semibold">Comment summary</h3>
          <Button variant="secondary" disabled={loading} onClick={load}>
            {error ? 'Try again' : data ? 'Refresh summary' : 'Summarize comments'}
          </Button>
        </div>
        <div role="status" aria-live="polite" className="empty:hidden">
          {loading && <p className="text-sm text-muted">Summarizing comments…</p>}
          {error && <p className="text-sm text-danger">{error}</p>}
          {data?.count === 0 && (
            <p className="text-sm text-muted">No comments yet. Be the first to leave one.</p>
          )}
          {data?.summary && (
            <div className="flex flex-col gap-1">
              <p dir="auto" className="text-base">
                {data.summary}
              </p>
              <p className="text-sm text-muted">
                {data.source ? data.source + ' · ' : 'AI · '}Based on {data.count}{' '}
                {data.count === 1 ? 'comment' : 'comments'}.
                {data.limited && ' Some feedback was shortened or omitted.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
