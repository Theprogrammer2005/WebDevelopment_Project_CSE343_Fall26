import { useEffect, useState } from 'react';
import Button from '../components/Button';
import Badge from '../components/Badge';

const STATUS_BADGE = {
  checked_in: { tone: 'success', label: 'Checked in' },
  valid: { tone: 'warning', label: 'Not checked in' },
  cancelled: { tone: 'danger', label: 'Cancelled' },
};

export default function EventAttendees({ eventId, authFetch }) {
  const [attendees, setAttendees] = useState([]);
  const [eventTitle, setEventTitle] = useState('');
  const [qrInput, setQrInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  async function loadAttendees() {
    setLoading(true);
    setError('');
    try {
      const res = await authFetch(`/api/events/${eventId}/attendees`);
      if (!res.ok) throw new Error('Failed to load attendees.');
      const data = await res.json();
      setEventTitle(data.eventTitle);
      setAttendees(data.attendees);
    } catch {
      setError("We couldn't load the attendee list.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAttendees();
  }, [eventId]);

  async function handleCheckIn(ticketId) {
    setFeedback('');
    const res = await authFetch(`/api/tickets/${ticketId}/check-in`, { method: 'PATCH' });
    const data = await res.json();
    if (!res.ok) return setFeedback(data.message || 'Check-in failed.');
    setFeedback('Attendee checked in.');
    loadAttendees();
  }

  async function handleQrCheckIn(e) {
    e.preventDefault();
    if (!qrInput.trim()) return;
    setFeedback('');
    const res = await authFetch('/api/tickets/check-in/qr', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ qrToken: qrInput.trim() }),
    });
    const data = await res.json();
    if (!res.ok) return setFeedback(data.message || 'Invalid QR token.');
    setQrInput('');
    setFeedback('QR check-in confirmed.');
    loadAttendees();
  }

  async function handleFlagNoShow(attendeeId) {
    setFeedback('');
    const res = await authFetch('/api/flags', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        targetUser: attendeeId,
        event: eventId,
        reason: 'no_show',
      }),
    });
    const data = await res.json();
    setFeedback(data.message || 'Could not flag attendee.');
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-8 sm:px-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold sm:text-3xl">Attendee list</h1>
        {eventTitle && <p className="text-sm text-muted">{eventTitle}</p>}
      </header>

      <section className="max-w-xl rounded-lg border border-line bg-surface p-4">
        <h2 className="text-xl font-semibold">QR code check-in</h2>
        <form onSubmit={handleQrCheckIn} className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="flex flex-1 flex-col gap-1">
            <label htmlFor="qr-token" className="text-sm font-medium">
              QR token
            </label>
            <input
              id="qr-token"
              value={qrInput}
              onChange={(e) => setQrInput(e.target.value)}
              placeholder="Paste or scan token"
              className="h-10 rounded-md border border-line-strong bg-surface px-3 text-base placeholder:text-muted focus-visible:outline-2 focus-visible:outline-accent"
            />
          </div>
          <Button type="submit" variant="primary">
            Check in ticket
          </Button>
        </form>
        {feedback && <p className="mt-2 text-sm text-muted">{feedback}</p>}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">Bookings ({attendees.length})</h2>

        {loading && <p className="text-sm text-muted">Loading attendees…</p>}

        {!loading && error && (
          <div className="flex flex-col items-start gap-2">
            <p className="text-sm text-danger">{error}</p>
            <Button variant="secondary" onClick={loadAttendees}>
              Try again
            </Button>
          </div>
        )}

        {!loading && !error && attendees.length === 0 && (
          <p className="text-sm text-muted">No attendees have booked tickets for this event yet.</p>
        )}

        {!loading && !error && attendees.length > 0 && (
          <div className="overflow-x-auto rounded-lg border border-line">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Attendee</th>
                  <th className="px-4 py-3 font-medium">Ticket type</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {attendees.map((t) => {
                  const statusInfo = STATUS_BADGE[t.status] || STATUS_BADGE.valid;
                  return (
                    <tr key={t._id}>
                      <td className="px-4 py-3">
                        <div className="font-medium">{t.attendee?.name}</div>
                        <div className="text-muted">{t.attendee?.email}</div>
                      </td>
                      <td className="px-4 py-3">{t.ticketType}</td>
                      <td className="px-4 py-3">
                        <Badge tone={statusInfo.tone}>{statusInfo.label}</Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex flex-wrap justify-end gap-2">
                          {t.status === 'valid' && (
                            <Button variant="primary" onClick={() => handleCheckIn(t._id)}>
                              Check in
                            </Button>
                          )}
                          {t.status === 'valid' && (
                            <Button variant="danger" onClick={() => handleFlagNoShow(t.attendee?._id)}>
                              Flag no-show
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}