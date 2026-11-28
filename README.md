# WebDevelopment_Project_CSE343_Fall26

Event Ticketing Platform (Project Idea 2) built on the MERN stack (JavaScript).

- **Organizer app**: create and manage events, ticket types, bookings, check-in
- **Attendee app**: browse and book events, manage bookings, comment, rate
- **Server**: one Express + MongoDB API used by both apps

## Prerequisites

- Node.js 24+ (see `.nvmrc`) and npm 11+
- MongoDB: a local install or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

## Setup

```bash
npm install
cp server/.env.example server/.env   # then edit the values
npm run dev
```

| What          | URL                            |
| ------------- | ------------------------------ |
| API           | http://localhost:5000/api      |
| API docs      | http://localhost:5000/api/docs |
| Attendee app  | http://localhost:5173          |
| Organizer app | http://localhost:5174          |

Both apps proxy `/api/*` to the server in development, so frontend code calls `/api/...` directly.

## Scripts (run from the repo root)

| Script                                                  | What it does                      |
| ------------------------------------------------------- | --------------------------------- |
| `npm run dev`                                           | Server + both apps together       |
| `npm run dev:server` / `dev:attendee` / `dev:organizer` | Run one part only                 |
| `npm run build`                                         | Production build of both apps     |
| `npm run lint`                                          | ESLint                            |
| `npm run format`                                        | Prettier (write)                  |
| `npm test`                                              | Server tests (Vitest + Supertest) |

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
    validators/    request validation
    middleware/    express middleware (errors, auth, ...)
    docs/          OpenAPI / Swagger document
  test/            API tests
apps/
  attendee/        React + Vite + Tailwind
  organizer/       React + Vite + Tailwind
    src/pages, components, hooks, lib
packages/
  shared/          code shared by server and apps (import from '@app/shared')
docs/              deliverables (schema diagram, API docs, contributions)
```
