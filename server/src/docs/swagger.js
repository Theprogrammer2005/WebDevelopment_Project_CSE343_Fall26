import { Router } from 'express';
import swaggerUi from 'swagger-ui-express';

// OpenAPI document served at /api/docs. Add your paths and schemas here as you build endpoints.
const openApiDocument = {
  openapi: '3.0.3',
  info: {
    title: 'Event Ticketing API',
    version: '0.1.0',
  },
  servers: [{ url: '/api' }],
  paths: {
    '/events/{eventId}/comments/summary': {
      post: {
        summary: 'Summarize visible comments for one event',
        description:
          'Requires an authenticated attendee. Uses up to 50 recent visible comments, up to 600 characters each. Empty feedback returns a null summary. Local demo may return a labeled static example.',
        parameters: [
          {
            name: 'eventId',
            in: 'path',
            required: true,
            schema: { type: 'string', pattern: '^[a-fA-F0-9]{24}$' },
          },
        ],
        responses: {
          200: {
            description: 'Summary or empty feedback',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['summary', 'count', 'limited'],
                  properties: {
                    summary: { type: 'string', nullable: true },
                    count: { type: 'integer', minimum: 0, maximum: 50 },
                    limited: { type: 'boolean' },
                  },
                },
              },
            },
          },
          400: { description: 'Invalid event ID' },
          401: { description: 'Sign in required' },
          403: { description: 'Access denied' },
          404: { description: 'Unavailable event' },
          429: { description: 'Rate limit' },
          503: { description: 'AI unavailable' },
        },
      },
    },
    '/health': {
      get: {
        summary: 'Health check',
        responses: { 200: { description: 'API is running' } },
      },
    },
  },
};

const docsRouter = Router();
docsRouter.use('/', swaggerUi.serve, swaggerUi.setup(openApiDocument));

export default docsRouter;
