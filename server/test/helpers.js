import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, inject } from 'vitest';
import { createApp } from '../src/app.js';
import Event from '../src/models/Event.js';

const HOUR = 60 * 60 * 1000;
const app = createApp();
let people = 0;

// Gives a test file its own empty database.
export function useDatabase(dbName) {
  beforeAll(async () => {
    await mongoose.connect(inject('mongoUri'), { dbName });
    await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
  });
  afterAll(() => mongoose.disconnect());
}

// send('post', '/events', person, body)
export function send(method, path, person, body) {
  const req = request(app)[method](`/api${path}`);
  if (person) req.set('Authorization', `Bearer ${person.token}`);
  return body ? req.send(body) : req;
}

export async function signUp(role) {
  people += 1;
  const account = {
    name: `Person ${people}`,
    email: `person${people}@example.com`,
    password: 'long-enough',
    role,
  };
  const res = await send('post', '/auth/register', null, account);
  return { ...res.body.user, token: res.body.token, password: account.password };
}

export const eventBody = (changes = {}) => ({
  title: 'Jazz night',
  description: 'Live music by the river.',
  category: 'Music',
  dateTime: new Date(Date.now() + 48 * HOUR).toISOString(),
  venue: 'Zamalek',
  ticketTypes: [
    { name: 'General', price: 100, quantity: 5 },
    { name: 'VIP', price: 300, quantity: 2 },
  ],
  ...changes,
});

export async function createEvent(organizer, changes) {
  const res = await send('post', '/events', organizer, eventBody(changes));
  return res.body;
}

export function book(person, event, ...quantities) {
  const items = quantities
    .map((quantity, i) => ({ ticketTypeId: event.ticketTypes[i]._id, quantity }))
    .filter((item) => item.quantity !== 0);
  return send('post', `/events/${event._id}/bookings`, person, { items });
}

// Moves an event into the past, which the API itself does not allow.
export function startEvent(event) {
  return Event.updateOne({ _id: event._id }, { dateTime: new Date(Date.now() - HOUR) });
}
