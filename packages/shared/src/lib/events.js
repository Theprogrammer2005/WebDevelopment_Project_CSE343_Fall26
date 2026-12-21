const HOUR = 60 * 60 * 1000;
const FEW_TICKETS = 10;

export const hasStarted = (event) => new Date(event.dateTime) <= new Date();

export const countTickets = (event) => event.ticketTypes.reduce((sum, t) => sum + t.quantity, 0);
export const countRemaining = (event) => event.ticketTypes.reduce((sum, t) => sum + t.remaining, 0);
export const countSold = (event) => countTickets(event) - countRemaining(event);

// The badge shown on an event: { label, tone }
export function getEventStatus(event) {
  const remaining = countRemaining(event);
  if (event.status === 'cancelled') return { label: 'Cancelled', tone: 'danger' };
  if (hasStarted(event)) {
    const recent = new Date() - new Date(event.dateTime) < 12 * HOUR;
    return recent ? { label: 'In progress', tone: 'success' } : { label: 'Past', tone: 'neutral' };
  }
  if (remaining === 0) return { label: 'Sold out', tone: 'neutral' };
  if (remaining <= FEW_TICKETS) return { label: 'Few tickets left', tone: 'warning' };
  return { label: 'On sale', tone: 'success' };
}
