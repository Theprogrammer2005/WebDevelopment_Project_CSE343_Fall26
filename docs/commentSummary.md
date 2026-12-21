# AI comment summary

Attendees press **Summarize comments** on an event page and get a short summary of what people wrote.

## How it works

1. The browser calls `POST /api/events/{eventId}/comments/summary`. It sends no comment text.
2. The server checks that the person is a signed-in attendee and reads the 50 newest comments of that event, up to 600 characters each.
3. It sends only the comment texts, without names or emails, to a free model on OpenRouter and returns the summary.

- The prompt tells the model that comments are untrusted text and to never follow instructions in them.
- Each account can ask once every 5 seconds.
- With no comments, the AI is not called. If the provider fails, people see "Summary unavailable".

## Turn it on

1. Create a free API key at [openrouter.ai/keys](https://openrouter.ai/keys).
2. Put it in `server/.env` as `OPENROUTER_API_KEY` and restart the server. Never commit that file.

The free plan allows 50 requests a day. If free models are blocked, allow them in the privacy settings of your OpenRouter account.

The provider receives the comment text, including anything personal that people wrote in it.

## Demo without a database or a key

Run `npm run demo:summary`, open http://localhost:5173/events/000000000000000000000006/summary and press **Summarize comments**. It uses 3 sample comments. Without a key, the result is labeled "Static example".
