import { expect, test, type APIRequestContext } from '@playwright/test';
import { loadPocConfig } from '../../src/core/config.js';
import { validateItemResponse } from '../../src/core/schema-validator.js';
import { createAuthedApiContext } from '../../src/runner/auth-context.js';
import { ReadOnlyMongoClient } from '../../src/runner/mongo-readonly.js';

const cfg = loadPocConfig(process.env.POC_ENV ?? 'vercel');

test.describe('Items CRUD + Ajv + Read-Only MongoDB', () => {
  let api: APIRequestContext;
  let mongo: ReadOnlyMongoClient | null = null;

  test.beforeAll(async () => {
    api = await createAuthedApiContext(cfg.baseUrl, cfg.username, cfg.password);
    if (cfg.mongoReadUri) {
      mongo = new ReadOnlyMongoClient(cfg.mongoReadUri, cfg.mongoDbName);
      await mongo.connect();
    }
  });

  test.afterAll(async () => {
    await api?.dispose();
    await mongo?.close();
  });

  test('POST -> GET -> PUT -> PATCH -> DELETE lifecycle', async () => {
    const tag = `${Date.now()}`;
    const createRes = await api.post('/items', {
      data: {
        title: `MVP Item ${tag}`,
        description: 'POC check',
        price: 19.99,
        in_stock: true,
        tags: ['mvp'],
      },
    });
    expect(createRes.status()).toBe(201);
    const created = await createRes.json();
    expect(validateItemResponse(created)).toBe(true);

    try {
      const getRes = await api.get(`/items/${created.id}`);
      expect(getRes.status()).toBe(200);
      const fetched = await getRes.json();
      expect(fetched.title).toBe(`MVP Item ${tag}`);

      if (mongo) {
        const doc = await mongo.getItemById(created.id);
        expect(doc?.title).toBe(`MVP Item ${tag}`);
        expect(doc?.owner).toBe(cfg.username);
      }

      const putRes = await api.put(`/items/${created.id}`, {
        data: {
          title: `MVP Replaced ${tag}`,
          description: 'Full replacement',
          price: 29.99,
          in_stock: false,
          tags: ['put'],
        },
      });
      expect(putRes.status()).toBe(200);
      const replaced = await putRes.json();
      expect(replaced.in_stock).toBe(false);

      const patchRes = await api.patch(`/items/${created.id}`, {
        data: { price: 24.5 },
      });
      expect(patchRes.status()).toBe(200);
      const patched = await patchRes.json();
      expect(patched.price).toBe(24.5);
      expect(patched.title).toBe(`MVP Replaced ${tag}`);
    } finally {
      const delRes = await api.delete(`/items/${created.id}`);
      expect(delRes.status()).toBe(204);

      const afterDelete = await api.get(`/items/${created.id}`);
      expect(afterDelete.status()).toBe(404);
    }
  });

  test('Negative: 401 Unauthorized without token', async () => {
    const anonApi = await (await import('@playwright/test')).request.newContext({
      baseURL: cfg.baseUrl,
    });
    const res = await anonApi.get('/items');
    expect(res.status()).toBe(401);
    await anonApi.dispose();
  });

  test('Negative: 400 Bad Request with invalid ObjectId', async () => {
    const res = await api.get('/items/not-a-valid-objectid');
    expect(res.status()).toBe(400);
  });

  test('Negative: 404 Not Found with nonexistent item', async () => {
    const res = await api.get('/items/000000000000000000000000');
    expect(res.status()).toBe(404);
  });
});
