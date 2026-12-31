import 'dotenv/config';
import type { PocEnvConfig } from '../types/contracts.js';

export function loadPocConfig(envName: string): PocEnvConfig {
  const baseUrl =
    process.env.API_BASE_URL ?? 'https://learning-fast-api-zane.vercel.app';
  const username = process.env.API_USERNAME ?? '';
  const password = process.env.API_PASSWORD ?? '';
  const mongoReadUri = process.env.MONGO_READ_URI || undefined;
  const mongoDbName = process.env.MONGO_DB_NAME ?? 'api_testing_db';

  if (!username || !password) {
    throw new Error('API_USERNAME and API_PASSWORD must be set in environment');
  }

  return { envName, baseUrl, username, password, mongoReadUri, mongoDbName };
}
