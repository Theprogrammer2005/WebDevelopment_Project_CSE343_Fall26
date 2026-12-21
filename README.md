# WebDevelopment_Project_CSE343_Fall26

Event Ticketing Platform (Project Idea 2) built on the MERN stack (JavaScript).

- **Attendee app**: search and filter events, book tickets, show QR tickets, cancel bookings, rate, comment, get an AI summary of the comments, flag organizers
- **Organizer app**: create, edit and cancel events with ticket types, see bookings and attendees, check people in by QR code or from the list, flag no-shows
- **Server**: one Express + MongoDB API used by both apps

More in [docs](docs/README.md): database schema, API docs, deployment, contributions and style guide.

## Prerequisites

- Node.js 24+ (see `.nvmrc`) and npm 11+
- MongoDB: a local install or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

## Setup

```bash
npm install
cp server/.env.example server/.env   # then edit the values
npm run seed                         # optional: sample accounts and events
npm run dev
```

| What          | URL                              |
| ------------- | -------------------------------- |
| API           | http://localhost:5000/api        |
| API docs      | http://localhost:5000/api/docs   |
| Attendee app  | http://localhost:5173            |
| Organizer app | http://localhost:5174/organizer/ |

`npm run seed` adds the demo accounts `attendee@example.com` and `organizer@example.com`. Their password is at the top of `server/seed.js`.

Both apps proxy `/api/*` to the server in development, so frontend code calls `/api/...` directly.

## Scripts (run from the repo root)

| Script                                                  | What it does                          |
| ------------------------------------------------------- | ------------------------------------- |
| `npm run dev`                                           | Server + both apps together           |
| `npm run dev:server` / `dev:attendee` / `dev:organizer` | Run one part only                     |
| `npm run seed`                                          | Add sample data, or refresh its dates |
| `npm run build`                                         | Production build of both apps         |
| `npm start`                                             | Run the built project on one port     |
| `npm run lint`                                          | ESLint                                |
| `npm run format`                                        | Prettier (write)                      |
| `npm test`                                              | Server tests (Vitest + Supertest)     |

The tests use their own temporary database. The first run downloads MongoDB (about 500 MB).

Install a package into one workspace with `-w`, e.g. `npm install zod -w server`.

## Project structure

```
server/            Express API
  src/
    config/        environment variables
    routes/        route definitions (mounted under /api)
    controllers/   request handlers
    services/      business logic
    models/        Mongoose models
    middleware/    express middleware (errors, auth)
    docs/          OpenAPI / Swagger document
  seed.js          sample data
  test/            API tests
apps/
  attendee/        React + Vite + Tailwind
  organizer/       React + Vite + Tailwind
    src/pages, components, lib
packages/
  shared/          components, hooks, styles and constants used by both apps
docs/              deliverables (schema diagram, contributions, guides)
render.yaml        hosting settings
```
