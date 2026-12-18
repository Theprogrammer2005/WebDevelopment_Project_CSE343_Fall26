# Attendee comment summary

Run npm ci with Node 24 and npm 11. Use npm run demo:summary, then visit http://localhost:5173/events/000000000000000000000006/summary and click Summarize comments. Stop with Ctrl+C. No MongoDB connection is needed for this local sample. Without a key the result is labeled Static example. For live generation put GROQ_API_KEY and an available GROQ_MODEL in server/.env and restart. Never commit that file. The provider receives comment text including any personal details people wrote in it. Use the sample data for the demonstration.

## Integration

- POST /api/events/{eventId}/comments/summary accepts no comment text from the browser. Swagger runs at /api/docs.
- Before activating for real accounts, mount the team authentication middleware ahead of the route so req.user holds the verified attendee role and ID. Until then normal requests receive 401.
- Confirm the proposed MongoDB fields with the event and feedback owners. The query expects events._id as ObjectId and status published, comments.eventId as ObjectId, status visible, deletedAt absent or null, text and createdAt. Reuse the team's visibility rules once available.
- Place CommentSummary inside the attendee event page with eventId and key set to the event's Mongo ID. The standalone page is available for development.
- The server limits each account to one request per five seconds per process. Add a shared rate limiter before scaling. Test with different accounts, removed comments and a second event on the real database.
- Run npm run lint, npm test and npm run build before opening a PR.

## Deployment

Build from the repository root using Node 24. Configure production secrets on your host. Run npm ci with dev dependencies during the build, then npm run build. If Linux bindings are absent from the lockfile, run npm install --no-save --include=optional first and verify both builds.
Run npm start -w server with NODE_ENV=production, SUMMARY_DEMO=0, MONGO_URI, JWT_SECRET, GROQ_API_KEY, GROQ_MODEL and CLIENT_ORIGINS set to both HTTPS frontend origins separated by a comma. Serve apps/attendee/dist and apps/organizer/dist on separate hosts. Proxy /api requests to Express before falling back to index.html for React routes. Confirm /api/health, /api/docs, authenticated summaries and booking flows from a second device before claiming deployment credit.
