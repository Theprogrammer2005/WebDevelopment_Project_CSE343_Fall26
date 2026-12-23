import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import docsRouter from './docs/swagger.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import apiRouter from './routes/index.js';

const securityHeaders = helmet({
  contentSecurityPolicy: {
    directives: {
      'img-src': ["'self'", 'data:', 'https:', 'http:'], // organizers link event images from anywhere
      'upgrade-insecure-requests': null, // the host in front of us handles HTTPS
      'worker-src': ["'self'", 'blob:'], // the QR scanner decodes in a worker
    },
  },
});

// Serves a built React app. Unknown paths return index.html, so React Router can handle them.
function serveApp(app, path, name) {
  const dist = fileURLToPath(new URL(`../../apps/${name}/dist`, import.meta.url));
  if (!fs.existsSync(dist)) return; // in development Vite serves the apps instead
  app.use(path, express.static(dist));
  app.use(path, (_req, res) => res.sendFile('index.html', { root: dist }));
}

export function createApp() {
  const app = express();

  app.use(securityHeaders);
  app.use(cors({ origin: env.clientOrigins }));
  app.use(express.json());
  if (env.nodeEnv !== 'test') app.use(morgan('dev'));

  app.use('/api/docs', docsRouter);
  app.use('/api', apiRouter, notFound);

  serveApp(app, '/organizer', 'organizer');
  serveApp(app, '/', 'attendee');

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
