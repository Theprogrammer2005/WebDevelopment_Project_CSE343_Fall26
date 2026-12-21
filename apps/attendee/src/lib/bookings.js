import { hasStarted } from '@app/shared/lib/events';

// The badge shown on a booking: { label, tone }
export function getBookingStatus({ status, event }) {
  if (status === 'cancelled') return { label: 'Cancelled', tone: 'neutral' };
  if (event.status === 'cancelled') return { label: 'Event cancelled', tone: 'danger' };
  if (hasStarted(event)) return { label: 'Past', tone: 'neutral' };
  return { label: 'Confirmed', tone: 'success' };
}
