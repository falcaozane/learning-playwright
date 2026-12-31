import { expect, test } from '@playwright/test';
import { loadPocConfig } from '../../src/core/config.js';
import { fetchLiveOpenApiPaths } from '../../src/sources/openapi-live.js';

const cfg = loadPocConfig(process.env.POC_ENV ?? 'vercel');

test('live FastAPI OpenAPI exposes expected auth and items routes', async () => {
  const paths = await fetchLiveOpenApiPaths(cfg.baseUrl);
  for (const expected of ['/health', '/auth/login', '/items', '/items/{item_id}']) {
    expect(paths).toContain(expected);
  }
});
