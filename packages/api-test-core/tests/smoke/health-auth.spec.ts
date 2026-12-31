import { expect, request, test } from '@playwright/test';
import { loadPocConfig } from '../../src/core/config.js';
import { createAuthedApiContext } from '../../src/runner/auth-context.js';

const cfg = loadPocConfig(process.env.POC_ENV ?? 'vercel');

test('health endpoint and JWT /auth/me check', async () => {
  const anon = await request.newContext({ baseURL: cfg.baseUrl });
  const health = await anon.get('/health');
  expect(health.status()).toBe(200);
  const healthData = await health.json();
  expect(healthData.status).toBe('ok');
  await anon.dispose();

  const authed = await createAuthedApiContext(cfg.baseUrl, cfg.username, cfg.password);
  const me = await authed.get('/auth/me');
  expect(me.status()).toBe(200);
  const meData = await me.json();
  expect(meData.username).toBe(cfg.username);
  await authed.dispose();
});
