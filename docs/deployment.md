# Deployment

One server runs everything, so there is one thing to host and one address to share:

| Address       | What it shows |
| ------------- | ------------- |
| `/`           | Attendee app  |
| `/organizer/` | Organizer app |
| `/api/docs`   | API docs      |

The database is on MongoDB Atlas. HTTPS is required, because phones only open the camera (for scanning QR codes) on HTTPS pages.

## Option 1: Render (free, recommended)

`render.yaml` already holds the settings.

1. In Atlas, open **Network Access** and add `0.0.0.0/0`. Render's address changes, so it can't be listed. The database is still protected by its password.
2. Sign in at [render.com](https://render.com) with GitHub.
3. Choose **New > Blueprint** and pick this repository.
4. Fill in `MONGO_URI` (your Atlas connection string, with `/event-ticketing` before the `?`) and `OPENROUTER_API_KEY`. Render creates `JWT_SECRET` itself.
5. Press **Apply** and wait for the first build.

After that, every push to `main` updates the site. The free plan sleeps after 15 minutes without visitors, and the next visit takes about a minute to load. Open the site shortly before the discussion.

## Option 2: Your own Ubuntu PC

```bash
git clone https://github.com/Zareia/WebDevelopment_Project_CSE343_Fall26.git
cd WebDevelopment_Project_CSE343_Fall26
npm ci
npm run build
cp server/.env.example server/.env   # fill it in, with NODE_ENV=production
npm start
```

The site is now on port 5000 of that PC. To reach it from outside your network with HTTPS, use a [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/) or [Tailscale Funnel](https://tailscale.com/kb/1223/funnel). Neither needs open ports on the router.

## Sample data

`npm run seed` adds demo accounts and events to the database in `server/.env`. It skips what is already there. Run it again before the discussion to move the demo events to fresh dates.

The demo password is public in `server/seed.js`, so anyone can sign in to the demo accounts. Don't use them for anything real.
