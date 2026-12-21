import { fileURLToPath } from 'node:url';
import { MongoMemoryServer } from 'mongodb-memory-server-core';

// Always the same folder, so MongoDB is downloaded once (about 500 MB, on the first test run).
const downloadDir = fileURLToPath(
  new URL('../../node_modules/.cache/mongodb-memory-server', import.meta.url),
);

// Starts one temporary MongoDB for the whole test run.
export default async function startDatabase(project) {
  const mongo = await MongoMemoryServer.create({ binary: { downloadDir } });
  project.provide('mongoUri', mongo.getUri());
  return () => mongo.stop();
}
