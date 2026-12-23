import { test, expect } from '@playwright/test';

test('get tags', async ({ request }) => {

    const url = "https://conduit-api.bondaracademy.com/api/tags"

    let tagsResponse = await request.get(url)
    let tagsResponseBody = await tagsResponse.json()

    // console.log(tagsResponse) // Response { status: 200, statusText: 'OK', headers: Headers {} }
    console.log(tagsResponseBody) // json content of the response as that of postman

    expect(tagsResponse.ok()).toBeTruthy() // status code is 200
    // expect(tagsResponse.status()).toBe(202) // status code is 200 so it will fail
    expect(tagsResponse.status()).toBe(200) // status code is 200 so it will pass
    expect(tagsResponseBody.tags.length).toBeLessThanOrEqual(10) // status text is OK so it will pass

})


test('get articles', async ({ request }) => {

    const url = "https://conduit-api.bondaracademy.com/api/articles?limit=10&offset=0"

    let articlesResponse = await request.get(url)
    let articlesResponseBody = await articlesResponse.json()

    // console.log(articlesResponse) // Response { status: 200, statusText: 'OK', headers: Headers {} }
    console.log(articlesResponseBody) // json content of the response as that of postman

    expect(articlesResponse.ok()).toBeTruthy() // status code is 200
    // expect(articlesResponse.status()).toBe(202) // status code is 200 so it will fail
    expect(articlesResponse.status()).toBe(200) // status code is 200 so it will pass
    expect(articlesResponseBody.articles.length).toBeLessThanOrEqual(10) // status text is OK so it will pass

})