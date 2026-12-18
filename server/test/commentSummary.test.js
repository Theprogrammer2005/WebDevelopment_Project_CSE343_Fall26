import { it as test } from 'vitest';
import assert from 'node:assert/strict';
import { generate, makeSummary } from '../src/services/commentSummary.js';
const eventId = 'a'.repeat(24);
const input = { user: { role: 'attendee' }, eventId };
for (const [status, params] of [
  [401, { eventId }],
  [403, { ...input, user: { role: 'organizer' } }],
  [400, { ...input, eventId: 'bad' }],
]) {
  test('reject before reading data ' + status, async () => {
    assert.equal((await makeSummary(assert.fail)(params))[0], status);
  });
}
test('hidden event', async () => assert.equal((await makeSummary(() => null)(input))[0], 404));
test('no comments skips AI', async () => {
  assert.deepEqual(await makeSummary(() => [], assert.fail)(input), [
    200,
    { summary: null, count: 0, limited: false },
  ]);
});
test('send only selected feedback to simulated provider', async () => {
  const rows = [
    { eventId, text: ' الصوت ممتاز ', email: 'private' },
    { eventId: 'b'.repeat(24), text: 'another event' },
  ];
  const mock = async (url, options) => {
    assert.equal(url, 'https://api.groq.com/openai/v1/chat/completions');
    assert.deepEqual(JSON.parse(JSON.parse(options.body).messages[1].content), ['الصوت ممتاز']);
    return Response.json({ choices: [{ message: { content: 'صوت ممتاز' } }] });
  };
  assert.deepEqual(
    await makeSummary(
      () => rows,
      (t) => generate(t, mock, 'fake'),
    )(input),
    [200, { summary: 'صوت ممتاز', count: 1, limited: false }],
  );
});
test('limited sample', async () => {
  const rows = Array(51).fill({ eventId, text: 'a'.repeat(700) });
  const result = await makeSummary(
    () => rows,
    async (t) => String(t[0].length),
  )(input);
  assert.deepEqual(result, [200, { summary: '600', count: 50, limited: true }]);
});
test('provider errors stay private', async () => {
  const result = await makeSummary(
    () => [{ eventId, text: 'Hi' }],
    () => {
      throw Error('secret');
    },
  )(input);
  assert.equal(result[0], 503);
  assert.ok(!JSON.stringify(result).includes('secret'));
});

import request from 'supertest';
import { createApp } from '../src/app.js';
test('rejects forged identity in request body', async () => {
  const res = await request(createApp())
    .post('/api/events/' + eventId + '/comments/summary')
    .send(input);
  assert.equal(res.status, 401);
  assert.equal(res.headers['cache-control'], 'no-store');
});
test('local sample is labeled and cannot read other events', async () => {
  const { vi } = await import('vitest');
  vi.stubEnv('NODE_ENV', 'development');
  vi.stubEnv('SUMMARY_DEMO', '1');
  vi.stubEnv('GROQ_API_KEY', '');
  vi.resetModules();
  try {
    const { createApp: factory } = await import('../src/app.js');
    const app = factory();
    const path = '/api/events/000000000000000000000006/comments/summary';
    const res = await request(app).post(path);
    assert.equal(res.status, 200);
    assert.equal(res.body.count, 3);
    assert.match(res.body.source, /AI off/);
    await request(app).post(path).expect(429);
    await request(app)
      .post('/api/events/' + eventId + '/comments/summary')
      .expect(401);
  } finally {
    vi.unstubAllEnvs();
    vi.resetModules();
  }
});
