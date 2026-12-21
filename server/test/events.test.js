import { describe, expect, it } from 'vitest';
import Ticket from '../src/models/Ticket.js';
import { book, createEvent, eventBody, send, signUp, startEvent, useDatabase } from './helpers.js';

useDatabase('events');

describe('accounts', () => {
  it('signs in with the right password on the right site only', async () => {
    const { email, password } = await signUp('attendee');
    const login = (body) => send('post', '/auth/login', null, body);

    expect((await login({ email, password, role: 'attendee' })).body.token).toBeTruthy();
    expect((await login({ email, password: 'wrong', role: 'attendee' })).status).toBe(401);
    expect((await login({ email, password, role: 'organizer' })).status).toBe(403);
    expect((await login({ email: { $gt: '' }, password, role: 'attendee' })).status).toBe(401);
  });

  it('rejects bad details and a repeated email, and never returns the password', async () => {
    const { email } = await signUp('attendee');
    const join = (changes) =>
      send('post', '/auth/register', null, {
        name: 'Mona',
        email: 'mona@example.com',
        password: 'long-enough',
        role: 'attendee',
        ...changes,
      });

    expect((await join({ email })).status).toBe(409);
    expect((await join({ email: 'nope' })).status).toBe(400);
    expect((await join({ password: 'short' })).status).toBe(400);
    expect((await join({ role: 'admin' })).status).toBe(400);
    expect(JSON.stringify((await join()).body)).not.toMatch(/passwordHash/);
  });
});

describe('managing events', () => {
  it('validates new events', async () => {
    const organizer = await signUp('organizer');
    const create = async (changes) =>
      (await send('post', '/events', organizer, eventBody(changes))).status;

    expect(await create()).toBe(201);
    expect(await create({ title: '' })).toBe(400);
    expect(await create({ category: 'Nope' })).toBe(400);
    expect(await create({ dateTime: '2020-01-01' })).toBe(400);
    expect(await create({ image: 'javascript:alert(1)' })).toBe(400);
    expect(await create({ ticketTypes: [] })).toBe(400);
    expect(await create({ ticketTypes: [{ name: 'A', price: -1, quantity: 1 }] })).toBe(400);
    expect(await create({ ticketTypes: [{ name: 'A', price: 1, quantity: 0 }] })).toBe(400);
  });

  it('ignores a made-up remaining count', async () => {
    const event = await createEvent(await signUp('organizer'), {
      ticketTypes: [{ name: 'General', price: 0, quantity: 2, remaining: 500 }],
    });
    expect(event.ticketTypes[0].remaining).toBe(2);
  });

  it('protects tickets that are already sold', async () => {
    const organizer = await signUp('organizer');
    const event = await createEvent(organizer);
    await book(await signUp('attendee'), event, 3);
    const [general, vip] = event.ticketTypes;
    const save = (ticketTypes) =>
      send('put', `/events/${event._id}`, organizer, eventBody({ ticketTypes }));

    expect((await save([{ ...general, quantity: 2 }, vip])).status).toBe(400);
    expect((await save([vip])).status).toBe(409);

    const saved = await save([
      { ...general, quantity: 4 },
      { name: 'Student', price: 50, quantity: 9 },
    ]);
    expect(saved.body.ticketTypes.map((t) => [t.name, t.quantity, t.remaining])).toEqual([
      ['General', 4, 1],
      ['Student', 9, 9],
    ]);
  });

  it('can only be edited or cancelled until the event starts', async () => {
    const organizer = await signUp('organizer');
    const event = await createEvent(organizer);
    const edit = (changes) => send('put', `/events/${event._id}`, organizer, eventBody(changes));

    expect((await edit({ dateTime: '2020-01-01' })).status).toBe(400);
    await startEvent(event);
    expect((await edit()).status).toBe(409);
    expect((await send('post', `/events/${event._id}/cancel`, organizer)).status).toBe(409);
  });

  it("does not let an organizer touch another organizer's event", async () => {
    const event = await createEvent(await signUp('organizer'));
    const other = await signUp('organizer');
    const path = `/events/${event._id}`;
    const responses = await Promise.all([
      send('put', path, other, eventBody()),
      send('post', `${path}/cancel`, other),
      send('get', `${path}/attendees`, other),
      send('get', `${path}/bookings`, other),
    ]);
    expect(responses.map((res) => res.status)).toEqual([403, 403, 403, 403]);
  });
});

describe('finding events', () => {
  it('searches and filters by category and date, and hides cancelled events', async () => {
    const organizer = await signUp('organizer');
    const day = (n) => new Date(Date.UTC(2090, 0, n, 12)).toISOString();
    await createEvent(organizer, {
      title: 'Robot (AI) expo',
      category: 'Technology',
      dateTime: day(5),
    });
    await createEvent(organizer, { title: 'Cup final', category: 'Sports', dateTime: day(9) });
    const gone = await createEvent(organizer, { title: 'Robot dance', dateTime: day(6) });
    await send('post', `/events/${gone._id}/cancel`, organizer);

    const titles = async (query) =>
      (await send('get', `/events?${new URLSearchParams(query)}`)).body.map((e) => e.title);

    expect(await titles({ search: 'robot (ai)' })).toEqual(['Robot (AI) expo']);
    expect(await titles({ category: 'Sports' })).toEqual(['Cup final']);
    expect(await titles({ from: day(8), to: day(10) })).toEqual(['Cup final']);
    expect(await titles({ search: 'robot', category: 'Sports' })).toEqual([]);
  });

  it('answers clearly when the event does not exist', async () => {
    expect((await send('get', '/events/nope')).status).toBe(400);
    expect((await send('get', `/events/${'a'.repeat(24)}`)).status).toBe(404);
  });
});

describe('event day', () => {
  it('checks each ticket in once, and only at the right event', async () => {
    const organizer = await signUp('organizer');
    const [event, otherEvent] = [await createEvent(organizer), await createEvent(organizer)];
    const person = await signUp('attendee');
    await book(person, event, 1);
    const { _id, qrToken } = await Ticket.findOne({ event: event._id });
    const scan = (where, token = qrToken) =>
      send('post', `/events/${where._id}/check-in`, organizer, { qrToken: token });

    expect((await send('get', `/tickets/${_id}/qr`, person)).body.qrDataUrl).toMatch(/^data:image/);
    expect((await scan(event, 'made-up')).status).toBe(404);
    expect((await scan(otherEvent)).status).toBe(409);

    const scans = await Promise.all([scan(event), scan(event), scan(event)]);
    expect(scans.map((res) => res.status).sort()).toEqual([200, 409, 409]);

    const list = await send('get', `/events/${event._id}/attendees`, organizer);
    expect(list.body.tickets[0]).toMatchObject({
      status: 'checked_in',
      attendee: { email: person.email },
    });
    expect(JSON.stringify(list.body)).not.toContain(qrToken);
  });
});

describe('ratings and comments', () => {
  it('lets people who booked rate once the event starts', async () => {
    const event = await createEvent(await signUp('organizer'));
    const [guest, stranger] = [await signUp('attendee'), await signUp('attendee')];
    await book(guest, event, 1);
    const rate = (person, rating) => send('put', `/events/${event._id}/rating`, person, { rating });

    expect((await rate(guest, 5)).status).toBe(409);
    await startEvent(event);
    expect((await rate(stranger, 1)).status).toBe(403);
    expect((await rate(guest, 6)).status).toBe(400);
    expect((await rate(guest, undefined)).status).toBe(400);
    await rate(guest, 2);
    expect((await rate(guest, 4)).status).toBe(200);

    const { body } = await send('get', `/events/${event._id}`, guest);
    expect(body).toMatchObject({ averageRating: 4, ratingCount: 1, mine: { rating: 4 } });
  });

  it('adds comments and lists the newest first', async () => {
    const event = await createEvent(await signUp('organizer'));
    const person = await signUp('attendee');
    const path = `/events/${event._id}/comments`;
    await send('post', path, person, { text: 'First' });
    await send('post', path, person, { text: 'Second' });
    expect((await send('post', path, person, { text: '  ' })).status).toBe(400);
    expect((await send('post', path, null, { text: 'Hi' })).status).toBe(401);

    const { body } = await send('get', path);
    expect(body.map((c) => c.text)).toEqual(['Second', 'First']);
    expect(body[0].attendee).toEqual({ _id: person._id, name: person.name });
  });

  it('reads the comments of the event for the AI summary', async () => {
    const event = await createEvent(await signUp('organizer'));
    const res = await send(
      'post',
      `/events/${event._id}/comments/summary`,
      await signUp('attendee'),
    );
    expect(res.body).toEqual({ summary: null, count: 0, limited: false });
  });
});

describe('flags', () => {
  it('lets organizers flag no-shows after the event starts', async () => {
    const organizer = await signUp('organizer');
    const event = await createEvent(organizer);
    const [noShow, guest] = [await signUp('attendee'), await signUp('attendee')];
    await book(noShow, event, 1);
    await book(guest, event, 1);
    const ticket = await Ticket.findOne({ event: event._id, attendee: guest._id });
    await send('patch', `/tickets/${ticket._id}/check-in`, organizer);
    const flag = (person) =>
      send('post', '/flags', organizer, { event: event._id, targetUser: person._id });

    expect((await flag(noShow)).status).toBe(409);
    await startEvent(event);
    expect((await flag(guest)).status).toBe(409);
    expect((await flag(noShow)).status).toBe(201);
    expect((await flag(noShow)).status).toBe(409);

    const { body } = await send('get', `/events/${event._id}/attendees`, organizer);
    const row = body.tickets.find((t) => t.attendee._id === noShow._id);
    expect(row).toMatchObject({ attendeeFlags: 1, flaggedByMe: true });
  });

  it('lets attendees flag the organizer of an event they booked', async () => {
    const organizer = await signUp('organizer');
    const event = await createEvent(organizer);
    const [guest, stranger] = [await signUp('attendee'), await signUp('attendee')];
    await book(guest, event, 1);
    const flag = (person, reason) =>
      send('post', '/flags', person, { event: event._id, reason, targetUser: stranger._id });

    expect((await flag(stranger, 'misrepresentation')).status).toBe(403);
    expect((await flag(guest, 'no_show')).status).toBe(400);
    expect((await flag(guest, 'cancelled_without_notice')).status).toBe(409);
    await send('post', `/events/${event._id}/cancel`, organizer);
    const { body } = await flag(guest, 'cancelled_without_notice');
    expect(body.targetUser).toBe(organizer._id);

    const page = await send('get', `/events/${event._id}`, guest);
    expect(page.body.organizer.flagCount).toBe(1);
    expect(page.body.mine.hasFlagged).toBe(true);
  });
});
