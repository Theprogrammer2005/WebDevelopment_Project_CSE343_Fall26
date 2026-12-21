import { describe, expect, it } from 'vitest';
import Event from '../src/models/Event.js';
import Ticket from '../src/models/Ticket.js';
import { book, createEvent, eventBody, send, signUp, startEvent, useDatabase } from './helpers.js';

useDatabase('bookings');

const remaining = async (event) =>
  (await Event.findById(event._id)).ticketTypes.map((type) => type.remaining);

describe('capacity rule', () => {
  it('never oversells when 20 people book the last 5 tickets at the same time', async () => {
    const event = await createEvent(await signUp('organizer'));
    const people = await Promise.all(Array.from({ length: 20 }, () => signUp('attendee')));

    const results = await Promise.all(people.map((person) => book(person, event, 1)));

    const statuses = results.map((res) => res.status);
    expect(statuses.filter((status) => status === 201)).toHaveLength(5);
    expect(statuses.filter((status) => status === 409)).toHaveLength(15);
    expect(await remaining(event)).toEqual([0, 2]);
    expect(await Ticket.countDocuments({ event: event._id })).toBe(5);
  });

  it('takes nothing when one of the ticket types is short', async () => {
    const event = await createEvent(await signUp('organizer'));
    const res = await book(await signUp('attendee'), event, 1, 3);
    expect(res.status).toBe(409);
    expect(await remaining(event)).toEqual([5, 2]);
  });

  it('keeps the count right when the organizer edits while people book', async () => {
    const organizer = await signUp('organizer');
    const event = await createEvent(organizer);
    const people = await Promise.all(Array.from({ length: 8 }, () => signUp('attendee')));
    const edit = eventBody({
      ticketTypes: event.ticketTypes.map((type) => ({ ...type, quantity: type.quantity + 1 })),
    });

    const [edited, ...booked] = await Promise.all([
      send('put', `/events/${event._id}`, organizer, edit),
      ...people.map((person) => book(person, event, 1)),
    ]);

    expect([200, 409]).toContain(edited.status);
    const sold = booked.filter((res) => res.status === 201).length;
    const [general] = (await Event.findById(event._id)).ticketTypes;
    expect(general.quantity - general.remaining).toBe(sold);
    expect(general.remaining).toBeGreaterThanOrEqual(0);
  });
});

describe('booking', () => {
  it('charges for every ticket type and creates one ticket per seat', async () => {
    const event = await createEvent(await signUp('organizer'));
    const person = await signUp('attendee');
    const res = await book(person, event, 2, 1);
    expect(res.body.total).toBe(500);

    const booking = await send('get', `/bookings/${res.body._id}`, person);
    expect(booking.body.tickets.map((t) => t.ticketType)).toEqual(['General', 'General', 'VIP']);
    expect(booking.body.tickets[0].qrToken).toBeUndefined();
  });

  it.each([[[-1]], [[0]], [[1.5]], [['1']], [[11]]])('rejects quantities %j', async (amounts) => {
    const event = await createEvent(await signUp('organizer'));
    const items = [{ ticketTypeId: event.ticketTypes[0]._id, quantity: amounts[0] }];
    const res = await send('post', `/events/${event._id}/bookings`, await signUp('attendee'), {
      items,
    });
    expect(res.status).toBe(400);
    expect(await remaining(event)).toEqual([5, 2]);
  });

  it('is closed for organizers, visitors, and cancelled or past events', async () => {
    const organizer = await signUp('organizer');
    const person = await signUp('attendee');
    const [cancelled, past, open] = await Promise.all([1, 2, 3].map(() => createEvent(organizer)));
    await send('post', `/events/${cancelled._id}/cancel`, organizer);
    await startEvent(past);

    expect((await book(person, cancelled, 1)).status).toBe(409);
    expect((await book(person, past, 1)).status).toBe(409);
    expect((await book(organizer, open, 1)).status).toBe(403);
    expect((await book(null, open, 1)).status).toBe(401);
  });

  it("does not show someone else's booking", async () => {
    const event = await createEvent(await signUp('organizer'));
    const { body: booking } = await book(await signUp('attendee'), event, 1);
    const other = await signUp('attendee');
    expect((await send('get', `/bookings/${booking._id}`, other)).status).toBe(404);
    expect((await send('post', `/bookings/${booking._id}/cancel`, other)).status).toBe(404);
  });
});

describe('cancelling a booking', () => {
  it('returns the seats once, even when cancelled several times at once', async () => {
    const event = await createEvent(await signUp('organizer'));
    const person = await signUp('attendee');
    const { body: booking } = await book(person, event, 3, 1);
    expect(await remaining(event)).toEqual([2, 1]);

    const results = await Promise.all(
      Array.from({ length: 5 }, () => send('post', `/bookings/${booking._id}/cancel`, person)),
    );

    expect(results.filter((res) => res.status === 200)).toHaveLength(1);
    expect(await remaining(event)).toEqual([5, 2]);
    expect(await Ticket.countDocuments({ booking: booking._id, status: 'cancelled' })).toBe(4);
  });

  it('is not possible after the event has started', async () => {
    const event = await createEvent(await signUp('organizer'));
    const person = await signUp('attendee');
    const { body: booking } = await book(person, event, 1);
    await startEvent(event);
    expect((await send('post', `/bookings/${booking._id}/cancel`, person)).status).toBe(409);
  });
});
