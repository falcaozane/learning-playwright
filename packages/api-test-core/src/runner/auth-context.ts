import { request, type APIRequestContext } from '@playwright/test';

export async function createAuthedApiContext(
  baseURL: string,
  username: string,
  password: string,
): Promise<APIRequestContext> {
  const bootstrap = await request.newContext({ baseURL });
  const res = await bootstrap.post('/auth/login', {
    form: { username, password },
  });

  if (!res.ok()) {
    const text = await res.text();
    await bootstrap.dispose();
    throw new Error(`JWT login failed (${res.status()}): ${text}`);
  }

  const { access_token } = (await res.json()) as { access_token: string };
  await bootstrap.dispose();

  return request.newContext({
    baseURL,
    extraHTTPHeaders: {
      Authorization: `Bearer ${access_token}`,
      'Content-Type': 'application/json',
    },
  });
}
