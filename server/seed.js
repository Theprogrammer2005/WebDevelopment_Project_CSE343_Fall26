// Fills the database with sample accounts and events: npm run seed
// It only touches the demo accounts below. Run it again to move their events to fresh dates.
import bcrypt from 'bcryptjs';
import { env } from './src/config/env.js';
import { connectDB, disconnectDB } from './src/db.js';
import Comment from './src/models/Comment.js';
import Event from './src/models/Event.js';
import Rating from './src/models/Rating.js';
import Ticket from './src/models/Ticket.js';
import User from './src/models/User.js';
import { createBooking } from './src/services/bookings.js';

// Everyone uses this password. The demo accounts hold no real data.
const PASSWORD = 'demo-password';
const ORGANIZER = { name: 'Nile Events', email: 'organizer@example.com' };
const ATTENDEES = [
  { name: 'Demo Attendee', email: 'attendee@example.com' },
  { name: 'Mona Ali', email: 'mona@example.com' },
  { name: 'Karim Adel', email: 'karim@example.com' },
  { name: 'Salma Nabil', email: 'salma@example.com' },
];

const photo = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=960&q=70`;

// types: [name, price, quantity]. bookings: [attendee number, tickets of each type].
// inDays: 0 means the event started an hour ago, so check-in and no-show flags can be tried.
const EVENTS = [
  {
    title: 'Nile Jazz Night',
    description:
      'An evening of live jazz by the river, with three local bands and a late jam session.\n\nDoors open one hour before the show.',
    category: 'Music',
    venue: 'Zamalek, Cairo',
    image: photo('1415201364774-f6f0bb35f28f'),
    inDays: 2,
    types: [
      ['General', 250, 120],
      ['VIP', 600, 20],
    ],
    bookings: [
      [0, [2, 0]],
      [1, [4, 2]],
      [2, [3, 0]],
    ],
    comments: [[1, 'Is there parking near the venue?']],
  },
  {
    title: 'Cairo Indie Festival',
    description: 'Twelve independent artists on two stages, with food trucks and a craft market.',
    category: 'Music',
    venue: 'New Cairo',
    image: photo('1470229722913-7c0e2dbbafd3'),
    inDays: 5,
    types: [
      ['General', 400, 300],
      ['Front stage', 900, 50],
    ],
    bookings: [
      [1, [6, 0]],
      [2, [0, 4]],
      [3, [8, 0]],
    ],
  },
  {
    title: 'Live Hits Party',
    description: 'Three DJs play the biggest songs of the year until late.',
    category: 'Music',
    venue: 'Downtown Cairo',
    image: photo('1501281668745-f7f57925c3b4'),
    inDays: 16,
    types: [['General', 180, 80]],
    bookings: [[3, [2]]],
  },
  {
    title: 'City Cup Final',
    description: 'The two best teams of the season meet in the final. Family area available.',
    category: 'Sports',
    venue: 'Cairo International Stadium',
    image: photo('1431324155629-1a6deb1dec8d'),
    inDays: 3,
    types: [
      ['Third class', 75, 500],
      ['First class', 300, 100],
    ],
    bookings: [
      [2, [5, 0]],
      [3, [0, 3]],
    ],
  },
  {
    title: 'Basketball All-Stars',
    description: 'Fans picked the players. Come early for the three-point contest.',
    category: 'Sports',
    venue: 'Nasr City, Cairo',
    image: photo('1546519638-68e109498ffc'),
    inDays: 12,
    types: [['General', 120, 200]],
    bookings: [[1, [2]]],
  },
  {
    title: 'Web Developers Meetup',
    description: 'Short talks on React, Node.js and databases, then time to meet other developers.',
    category: 'Technology',
    venue: 'Smart Village, Giza',
    image: photo('1540575467063-178a50c2df87'),
    inDays: 6,
    types: [['Free entry', 0, 60]],
    bookings: [
      [0, [1]],
      [2, [2]],
    ],
  },
  {
    title: 'Startup Pitch Evening',
    description: 'Ten founders pitch to a panel of investors. The audience picks a winner too.',
    category: 'Business',
    venue: 'Maadi, Cairo',
    image: photo('1505373877841-8d25f7d46678'),
    inDays: 9,
    types: [['General', 100, 12]],
    bookings: [
      [1, [4]],
      [3, [3]],
    ],
  },
  {
    title: 'Study Skills Workshop',
    description: 'A practical half day on planning, note taking and preparing for exams.',
    category: 'Education',
    venue: 'Abbassia, Cairo',
    image: photo('1503676260728-1c00da094a0b'),
    inDays: 10,
    types: [['Seat', 50, 6]],
    bookings: [
      [2, [4]],
      [3, [2]],
    ],
  },
  {
    title: 'Modern Art Open House',
    description: 'Meet the artists, see new work and join a free painting session.',
    category: 'Art',
    venue: 'Garden City, Cairo',
    image: photo('1531243269054-5ebf6f34081e'),
    inDays: 4,
    types: [
      ['Visit', 0, 100],
      ['Painting session', 150, 25],
    ],
    bookings: [[1, [1, 1]]],
  },
  {
    title: 'Open Air Cinema',
    description: 'A classic film under the stars.',
    category: 'Other',
    venue: 'Al-Azhar Park, Cairo',
    image: '',
    inDays: 7,
    types: [['General', 90, 150]],
    bookings: [[0, [2]]],
    cancelled: true,
  },
  {
    title: 'Robotics Demo Day',
    description: 'Student teams show the robots they built this semester.',
    category: 'Technology',
    venue: 'Abbassia, Cairo',
    image: photo('1485827404703-89b55fcc595e'),
    inDays: 0,
    types: [['General', 40, 100]],
    bookings: [
      [0, [2]],
      [1, [1]],
      [2, [1]],
      [3, [1]],
    ],
    checkedIn: 1,
  },
  {
    title: 'Winter Acoustic Session',
    description: 'A quiet night of acoustic covers and original songs.',
    category: 'Music',
    venue: 'Heliopolis, Cairo',
    image: photo('1493225457124-a3eb161ffa5f'),
    inDays: -6,
    types: [['General', 200, 60]],
    bookings: [
      [0, [2]],
      [1, [2]],
      [2, [1]],
      [3, [1]],
    ],
    ratings: [
      [1, 5],
      [2, 3],
      [3, 4],
    ],
    comments: [
      [1, 'The sound was excellent and the staff were very helpful.'],
      [2, 'Great music, but we waited 40 minutes to get in.'],
      [3, 'Lovely atmosphere. The seats at the back were a bit cramped.'],
      [1, 'I would go again, just come early because parking is hard to find.'],
    ],
  },
];

const DAY = 24 * 60 * 60 * 1000;

function getDate(inDays) {
  if (inDays === 0) return new Date(Date.now() - DAY / 24);
  const date = new Date(Date.now() + inDays * DAY);
  date.setUTCHours(18, 0, 0, 0); // 8 PM in Cairo in winter
  return date;
}

function moveToDates(organizer) {
  return Promise.all(
    EVENTS.map(({ title, inDays }) =>
      Event.updateOne({ organizer: organizer._id, title }, { dateTime: getDate(inDays) }),
    ),
  );
}

async function addEvent(organizer, attendees, sample) {
  const { types, bookings, comments = [], ratings = [], cancelled, checkedIn = 0 } = sample;
  const event = await Event.create({
    ...sample,
    organizer: organizer._id,
    dateTime: new Date(Date.now() + DAY), // open for booking, moveToDates sets the real date
    ticketTypes: types.map(([name, price, quantity]) => ({ name, price, quantity })),
  });

  for (const [who, quantities] of bookings) {
    const items = quantities
      .map((quantity, i) => ({ ticketTypeId: event.ticketTypes[i]._id, quantity }))
      .filter((item) => item.quantity > 0);
    await createBooking(attendees[who]._id, event._id, items);
  }
  for (const [who, text] of comments) {
    await Comment.create({ event: event._id, attendee: attendees[who]._id, text });
  }
  for (const [who, rating] of ratings) {
    await Rating.create({ event: event._id, attendee: attendees[who]._id, rating });
  }
  if (checkedIn > 0) {
    await Ticket.updateOne(
      { event: event._id, attendee: attendees[checkedIn]._id },
      { status: 'checked_in', checkedInAt: new Date(), checkedInBy: organizer._id },
    );
  }
  if (cancelled) await Event.updateOne({ _id: event._id }, { status: 'cancelled' });
}

await connectDB(env.mongoUri);

let organizer = await User.findOne({ email: ORGANIZER.email });
if (organizer) {
  console.log('The sample data is already there. Moving its events to fresh dates.');
} else {
  const passwordHash = await bcrypt.hash(PASSWORD, 10);
  organizer = await User.create({ ...ORGANIZER, role: 'organizer', passwordHash });
  const attendees = await User.create(
    ATTENDEES.map((person) => ({ ...person, role: 'attendee', passwordHash })),
  );
  await Promise.all(EVENTS.map((sample) => addEvent(organizer, attendees, sample)));
  console.log(`Added ${EVENTS.length} events and ${ATTENDEES.length + 1} accounts.`);
}
await moveToDates(organizer);

await disconnectDB();
