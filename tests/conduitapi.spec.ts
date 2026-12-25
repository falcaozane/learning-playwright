import { test, expect } from '@playwright/test';

const API_BASE = 'https://conduit-api.bondaracademy.com/api';

test.describe('Conduit API testing', () => {
  let authToken = '';

  test.beforeAll(async ({ request }) => {
    const loginResponse = await request.post(`${API_BASE}/users/login`, {
      data: {
        user: {
          email: 'falcaoaurea15@gmail.com',
          password: 'Test@1234',
        },
      },
    });

    expect(loginResponse.ok()).toBeTruthy();
    const loginBody = await loginResponse.json();
    authToken = loginBody.user.token;
  });

  test('create new article', async ({ request }) => {
    const newArticle = {
      article: {
        title: `New Article from Playwright API Test ${Date.now()}`,
        description: 'New Article Description',
        body: 'New Article Body',
        tagList: ['new', 'article'],
      },
    };

    const createArticleResponse = await request.post(`${API_BASE}/articles`, {
      data: newArticle,
      headers: {
        Authorization: `Token ${authToken}`,
      },
    });

    console.log(createArticleResponse.status());
    const body = await createArticleResponse.json();
    console.log(body);

    expect([200, 201]).toContain(createArticleResponse.status());
    expect(body.article.title).toBe(newArticle.article.title);
  });
});