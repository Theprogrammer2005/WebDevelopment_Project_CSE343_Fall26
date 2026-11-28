import { env } from './config/env.js';
import { connectDB } from './db.js';
import { createApp } from './app.js';

async function main() {
  await connectDB(env.mongoUri);

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`API listening on http://localhost:${env.port}`);
  });
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
