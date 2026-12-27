import { test, expect } from '@playwright/test';

const API_BASE = 'https://conduit-api.bondaracademy.com/api';

test.describe('Conduit API testing', () => {
  // test.describe.configure({ mode: 'serial' });
  let authToken : string = '';
  let createdSlug = '';

  // hooks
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

  test('Create new Article', async ({ request }) => {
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

    //console.log(createArticleResponse.status());
    const body = await createArticleResponse.json();
    //console.log(body);
    createdSlug = body.article.slug;

    expect([200, 201]).toContain(createArticleResponse.status());
    expect(body.article.title).toBe(newArticle.article.title);
    expect(createdSlug).toBeTruthy();
  });

  test('Update Article', async ({ request }) => {
    const updatedArticle = {
      article: {
        title: `New updated Article from Playwright API Test ${Date.now()}`,
        description: 'New updated Article Description',
        body: 'New updated Article Body',
        tagList: ['new', 'article'],
      },
    }

    const updateArticleResponse = await request.put(
      `${API_BASE}/articles/${createdSlug}`,
      {
        data: updatedArticle,
        headers: {
          Authorization: `Token ${authToken}`,
        },
      }
    );

    const body = await updateArticleResponse.json();

    // Update the slug so Delete article targets the renamed article
    createdSlug = body.article.slug;

    expect(body.article.title).toBe(updatedArticle.article.title);
    expect(body.article.description).toBe(updatedArticle.article.description);
    expect(body.article.body).toBe(updatedArticle.article.body);
    expect(body.article.tagList).toEqual(updatedArticle.article.tagList);

  });

  test('Delete Article', async ({ request }) => {
    expect(createdSlug).toBeTruthy();

    const deleteArticleResponse = await request.delete(
      `${API_BASE}/articles/${createdSlug}`,
      {
        headers: {
          Authorization: `Token ${authToken}`,
        },
      }
    );

    expect(deleteArticleResponse.status()).toBe(204);
  });

  
  
  test('Get Tags', async ({ request }) => {
    const url = "https://conduit-api.bondaracademy.com/api/tags"

    let tagsResponse = await request.get(url)

    let tagsResponseBody = await tagsResponse.json()

    // console.log(tagsResponse) // Response { status: 200, statusText: 'OK', headers: Headers {} }

    // console.log(tagsResponseBody) // json content of the response as that of postman

    expect(tagsResponse.ok()).toBeTruthy() // status code is 200

    // expect(tagsResponse.status()).toBe(202) // status code is 200 so it will fail

    expect(tagsResponse.status()).toBe(200) // status code is 200 so it will pass

    expect(tagsResponseBody.tags.length).toBeLessThanOrEqual(10) // status text is OK so it will pass

  })

  test('Get Articles', async ({ request }) => {

    const url = "https://conduit-api.bondaracademy.com/api/articles?limit=10&offset=0"



    let articlesResponse = await request.get(url)

    let articlesResponseBody = await articlesResponse.json()

    // console.log(articlesResponse) // Response { status: 200, statusText: 'OK', headers: Headers {} }

    // console.log(articlesResponseBody) // json content of the response as that of postman

    expect(articlesResponse.ok()).toBeTruthy() // status code is 200

    // expect(articlesResponse.status()).toBe(202) // status code is 200 so it will fail

    expect(articlesResponse.status()).toBe(200) // status code is 200 so it will pass

    expect(articlesResponseBody.articles.length).toBeLessThanOrEqual(10) // status text is OK so it will pass
  })

  // hooks
  test.afterAll(async({})=>{

    console.log("All tests completed successfully. Cleaning up resources if any.")

  });

});