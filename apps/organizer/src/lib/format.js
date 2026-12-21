const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'EGP',
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const timeFormatter = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
});

export function formatPrice(price) {
  const value = Number(price) || 0;
  return value === 0 ? 'Free' : priceFormatter.format(value);
}

export function formatDate(iso) {
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? iso : dateFormatter.format(parsed);
}

export function formatTime(iso) {
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? '' : timeFormatter.format(parsed);
}

export function formatDateTime(iso) {
  const date = formatDate(iso);
  const time = formatTime(iso);
  return time ? `${date} · ${time}` : date;
}

export function toDateTimeLocal(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(
    d.getDate(),
  )}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function getTotalCapacity(ticketTypes = []) {
  return ticketTypes.reduce(
    (sum, ticket) => sum + (Number(ticket.quantity) || 0),
    0,
  );
}

export function getPriceSummary(ticketTypes = []) {
  if (ticketTypes.length === 0) return 'Free';

  const prices = ticketTypes
    .map((ticket) => Number(ticket.price) || 0)
    .sort((a, b) => a - b);

  const min = prices[0];
  const max = prices[prices.length - 1];

  if (min === 0 && max === 0) return 'Free';
  if (min === max) return formatPrice(min);
  if (min === 0) return `Free – ${formatPrice(max)}`;
  return `From ${formatPrice(min)}`;
}