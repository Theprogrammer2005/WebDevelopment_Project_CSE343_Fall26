import { CATEGORIES } from '@app/shared';

// The API documentation shown at /api/docs. When you add or change a route, update it here too.

const ref = (name) => ({ $ref: `#/components/schemas/${name}` });
const list = (name) => ({ type: 'array', items: ref(name) });
const json = (schema) => ({ content: { 'application/json': { schema } } });
const id = { type: 'string', example: '6766f0c2a1b2c3d4e5f60718' };

const ERRORS = {
  400: 'Invalid input',
  401: 'Not signed in',
  403: 'Not allowed for this account',
  404: 'Not found',
  409: 'Conflicts with the current state',
  429: 'Too many requests',
  503: 'AI provider unavailable',
};

// Describes one route. `role` is who may call it; leave it out for public routes.
function route({ tag, summary, description, role, path = [], query, body, success, errors = [] }) {
  const [status, text, schema] = success;
  const failures = role ? [401, 403, ...errors] : errors;
  return {
    tags: [tag],
    summary,
    description: [role && `Requires ${role} account.`, description].filter(Boolean).join(' '),
    ...(role && { security: [{ bearerAuth: [] }] }),
    parameters: [
      ...path.map((name) => ({ name, in: 'path', required: true, schema: id })),
      ...Object.entries(query ?? {}).map(([name, schema]) => ({ name, in: 'query', schema })),
    ],
    ...(body && { requestBody: { required: true, ...json(body) } }),
    responses: {
      [status]: { description: text, ...(schema && json(schema)) },
      ...Object.fromEntries(
        [...new Set(failures)]
          .sort()
          .map((code) => [code, { description: ERRORS[code], ...json(ref('Error')) }]),
      ),
    },
  };
}

const ATTENDEE = 'an attendee';
const ORGANIZER = 'an organizer';

const paths = {
  '/health': {
    get: route({ tag: 'Health', summary: 'Health check', success: [200, 'The API is running'] }),
  },

  '/auth/register': {
    post: route({
      tag: 'Accounts',
      summary: 'Create an account',
      body: ref('Register'),
      success: [201, 'Signed in', ref('Session')],
      errors: [400, 409],
    }),
  },
  '/auth/login': {
    post: route({
      tag: 'Accounts',
      summary: 'Sign in',
      description:
        'Copy the returned token, click Authorize at the top of this page and paste it to try the protected routes.',
      body: ref('Login'),
      success: [200, 'Signed in', ref('Session')],
      errors: [401, 403],
    }),
  },

  '/events': {
    get: route({
      tag: 'Events',
      summary: 'Search and filter events',
      description: 'Returns events that are not cancelled, soonest first. The default is upcoming.',
      query: {
        search: { type: 'string', description: 'Looks in the title, venue and description' },
        category: { type: 'string', enum: CATEGORIES },
        from: { type: 'string', format: 'date-time' },
        to: { type: 'string', format: 'date-time' },
      },
      success: [200, 'Events', list('Event')],
      errors: [400],
    }),
    post: route({
      tag: 'Events',
      summary: 'Create an event',
      role: ORGANIZER,
      body: ref('EventInput'),
      success: [201, 'Created', ref('Event')],
      errors: [400],
    }),
  },
  '/events/mine': {
    get: route({
      tag: 'Events',
      summary: 'List my events',
      role: ORGANIZER,
      success: [200, 'Events', list('Event')],
    }),
  },
  '/events/{eventId}': {
    get: route({
      tag: 'Events',
      summary: 'Get one event',
      description:
        'Adds the average rating, the organizer and, for a signed-in attendee, what they already did (`mine`).',
      path: ['eventId'],
      success: [200, 'Event', ref('EventDetails')],
      errors: [400, 404],
    }),
    put: route({
      tag: 'Events',
      summary: 'Edit an event',
      description:
        'Send the `_id` of each ticket type you keep. Sold tickets are protected: a quantity cannot go below the number sold, and a type with sales cannot be removed.',
      role: ORGANIZER,
      path: ['eventId'],
      body: ref('EventInput'),
      success: [200, 'Saved', ref('Event')],
      errors: [400, 404, 409],
    }),
  },
  '/events/{eventId}/cancel': {
    post: route({
      tag: 'Events',
      summary: 'Cancel an event',
      role: ORGANIZER,
      path: ['eventId'],
      success: [200, 'Cancelled', ref('Event')],
      errors: [404, 409],
    }),
  },

  '/events/{eventId}/bookings': {
    post: route({
      tag: 'Bookings',
      summary: 'Book tickets',
      description:
        'The payment is simulated. All tickets are taken in one database operation, so an event is never oversold. Returns 409 when there are not enough tickets left.',
      role: ATTENDEE,
      path: ['eventId'],
      body: ref('BookingInput'),
      success: [201, 'Booked', ref('Booking')],
      errors: [400, 404, 409],
    }),
    get: route({
      tag: 'Bookings',
      summary: 'List the bookings of my event',
      role: ORGANIZER,
      path: ['eventId'],
      success: [200, 'Bookings', list('Booking')],
      errors: [404],
    }),
  },
  '/bookings': {
    get: route({
      tag: 'Bookings',
      summary: 'List my bookings',
      role: ATTENDEE,
      success: [200, 'Bookings', list('Booking')],
    }),
  },
  '/bookings/{bookingId}': {
    get: route({
      tag: 'Bookings',
      summary: 'Get one of my bookings with its tickets',
      role: ATTENDEE,
      path: ['bookingId'],
      success: [200, 'Booking', ref('Booking')],
      errors: [404],
    }),
  },
  '/bookings/{bookingId}/cancel': {
    post: route({
      tag: 'Bookings',
      summary: 'Cancel my booking',
      description: 'Possible until the event starts. The tickets go back on sale.',
      role: ATTENDEE,
      path: ['bookingId'],
      success: [200, 'Cancelled'],
      errors: [404, 409],
    }),
  },

  '/tickets/{ticketId}/qr': {
    get: route({
      tag: 'Check-in',
      summary: 'Get the QR code of my ticket',
      role: ATTENDEE,
      path: ['ticketId'],
      success: [200, 'QR code', { type: 'object', properties: { qrDataUrl: { type: 'string' } } }],
      errors: [404],
    }),
  },
  '/events/{eventId}/attendees': {
    get: route({
      tag: 'Check-in',
      summary: 'List the tickets and attendees of my event',
      role: ORGANIZER,
      path: ['eventId'],
      success: [
        200,
        'Attendees',
        { type: 'object', properties: { event: ref('Event'), tickets: list('Ticket') } },
      ],
      errors: [404],
    }),
  },
  '/events/{eventId}/check-in': {
    post: route({
      tag: 'Check-in',
      summary: 'Check in a scanned QR code',
      role: ORGANIZER,
      path: ['eventId'],
      body: { type: 'object', required: ['qrToken'], properties: { qrToken: { type: 'string' } } },
      success: [200, 'Checked in', ref('Ticket')],
      errors: [404, 409],
    }),
  },
  '/tickets/{ticketId}/check-in': {
    patch: route({
      tag: 'Check-in',
      summary: 'Check in a ticket from the attendee list',
      role: ORGANIZER,
      path: ['ticketId'],
      success: [200, 'Checked in', ref('Ticket')],
      errors: [404, 409],
    }),
  },

  '/events/{eventId}/rating': {
    put: route({
      tag: 'Feedback',
      summary: 'Rate an event',
      description:
        'For attendees with a booking, once the event has started. Rating again edits it.',
      role: ATTENDEE,
      path: ['eventId'],
      body: {
        type: 'object',
        required: ['rating'],
        properties: { rating: { type: 'integer', minimum: 1, maximum: 5 } },
      },
      success: [200, 'Saved'],
      errors: [400, 404, 409],
    }),
  },
  '/events/{eventId}/comments': {
    get: route({
      tag: 'Feedback',
      summary: 'List comments, newest first',
      path: ['eventId'],
      success: [200, 'Comments', list('Comment')],
      errors: [400],
    }),
    post: route({
      tag: 'Feedback',
      summary: 'Add a comment',
      role: ATTENDEE,
      path: ['eventId'],
      body: {
        type: 'object',
        required: ['text'],
        properties: { text: { type: 'string', maxLength: 1000 } },
      },
      success: [201, 'Added', ref('Comment')],
      errors: [400, 404],
    }),
  },
  '/events/{eventId}/comments/summary': {
    post: route({
      tag: 'Feedback',
      summary: 'Summarize the comments with AI',
      description:
        'Uses the 50 newest comments, up to 600 characters each. Without comments the summary is null. One request every 5 seconds per attendee.',
      role: ATTENDEE,
      path: ['eventId'],
      success: [200, 'Summary', ref('CommentSummary')],
      errors: [400, 404, 429, 503],
    }),
  },
  '/flags': {
    post: route({
      tag: 'Feedback',
      summary: 'Flag an organizer or an attendee',
      description:
        'Attendees flag the organizer of an event they booked and send `event` and `reason`. Organizers flag a no-show after the event starts and send `event` and `targetUser`.',
      role: 'an attendee or organizer',
      body: ref('FlagInput'),
      success: [201, 'Flagged'],
      errors: [400, 404, 409],
    }),
  },
};

const text = (example) => ({ type: 'string', example });
const number = (example) => ({ type: 'number', example });
const date = { type: 'string', format: 'date-time' };
const object = (properties, required) => ({
  type: 'object',
  properties,
  ...(required && { required }),
});

const eventFields = {
  title: text('Jazz by the Nile'),
  description: text('Live music by the river.'),
  category: { type: 'string', enum: CATEGORIES },
  dateTime: date,
  venue: text('Zamalek, Cairo'),
  image: text('https://example.com/event.jpg'),
};
const ticketType = { name: text('General'), price: number(250), quantity: number(100) };
const event = {
  _id: id,
  organizer: id,
  ...eventFields,
  status: { type: 'string', enum: ['published', 'cancelled'] },
  ticketTypes: {
    type: 'array',
    items: object({ _id: id, ...ticketType, remaining: number(40) }),
  },
};
const person = object({ _id: id, name: text('Mona Ali'), email: text('mona@example.com') });
const role = { type: 'string', enum: ['attendee', 'organizer'] };
const login = { email: text('mona@example.com'), password: text('at-least-8-characters'), role };

const schemas = {
  Error: object({ message: text('What went wrong and what to do about it.') }),
  Register: object({ name: text('Mona Ali'), ...login }, ['name', 'email', 'password', 'role']),
  Login: object(login, ['email', 'password', 'role']),
  Session: object({
    token: text('eyJhbGciOiJIUzI1NiIs…'),
    user: object({ _id: id, name: text('Mona Ali'), email: text('mona@example.com'), role }),
  }),
  EventInput: object(
    {
      ...eventFields,
      ticketTypes: { type: 'array', items: object({ _id: id, ...ticketType }) },
    },
    ['title', 'description', 'category', 'dateTime', 'venue', 'ticketTypes'],
  ),
  Event: object(event),
  EventDetails: object({
    ...event,
    organizer: object({ _id: id, name: text('Nile Events'), flagCount: number(0) }),
    averageRating: number(4.5),
    ratingCount: number(12),
    mine: object({
      hasBooking: { type: 'boolean' },
      rating: { type: 'integer', nullable: true, example: 5 },
      hasFlagged: { type: 'boolean' },
    }),
  }),
  BookingInput: object(
    { items: { type: 'array', items: object({ ticketTypeId: id, quantity: number(2) }) } },
    ['items'],
  ),
  Booking: object({
    _id: id,
    attendee: id,
    event: id,
    items: {
      type: 'array',
      items: object({
        ticketTypeId: id,
        name: text('General'),
        price: number(250),
        quantity: number(2),
      }),
    },
    total: number(500),
    status: { type: 'string', enum: ['confirmed', 'cancelled'] },
    createdAt: date,
  }),
  Ticket: object({
    _id: id,
    attendee: person,
    ticketType: text('General'),
    status: { type: 'string', enum: ['valid', 'checked_in', 'cancelled'] },
    checkedInAt: { ...date, nullable: true },
  }),
  Comment: object({
    _id: id,
    attendee: object({ _id: id, name: text('Mona Ali') }),
    text: text('Great sound and helpful staff.'),
    createdAt: date,
  }),
  CommentSummary: object({
    summary: { type: 'string', nullable: true, example: 'Guests praised the sound and staff.' },
    count: number(12),
    limited: { type: 'boolean', description: 'True when some comments were left out or shortened' },
  }),
  FlagInput: object(
    {
      event: id,
      targetUser: id,
      reason: { type: 'string', enum: ['cancelled_without_notice', 'misrepresentation', 'other'] },
      details: { type: 'string', maxLength: 500 },
    },
    ['event'],
  ),
};

export const openApiDocument = {
  openapi: '3.0.3',
  info: {
    title: 'Event Ticketing API',
    version: '1.0.0',
    description: 'Used by the attendee and organizer apps. Errors look like `{ "message": "…" }`.',
  },
  servers: [{ url: '/api' }],
  paths,
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    schemas,
  },
};
