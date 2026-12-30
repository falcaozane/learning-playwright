import {test} from '../utils/fixtures';
import { expect } from "@playwright/test"

let authToken: string;

test.beforeAll(async ({ api }) => {

    const tokenResponse = await api
      .path('/users/login')
      .body({
        "user": {
          "email": "falcaoaurea15@gmail.com",
          "password": "Test@1234"
        }
      })
      .postRequest(200)
      
    authToken = 'Token ' + tokenResponse.user.token;
        
})

    

test('Get Articles', async ({ api }) => {
    
    const response = await api
    .path('/articles')
    .params({
        limit: 10,
        offset: 0
    })
    .getRequest(200)

    //console.log(response)

    expect(response.articles.length).toBeLessThanOrEqual(10)
    expect(response.articlesCount).toEqual(10)
    
})

test('Get Tags', async ({ api }) => {
    
    const response = await api
    .path('/tags')
    .getRequest(200)


    //console.log(response)

    expect(response.tags[0]).toEqual('Test')


    expect(response.tags.length).toBeLessThanOrEqual(10) // status text is OK so it will pass
    
})


test('Create & Delete Article', async ({ api })=>{

    const createArticleResponse = await api
    .path('/articles')
    .headers({Authorization : authToken})
    .body({
        "article": {
            "title": "Test Article 2",
            "description": "Test Description 2",
            "body": "Test Body 2",
            "tagList": ["Test"]
        }
    })
    .postRequest(201)
    expect(createArticleResponse.article.title).toBe("Test Article 2")
    const slugID = createArticleResponse.article.slug;

    const articleResponse = await api
    .path(`/articles`)
    .headers({Authorization : authToken})
    .params({
        limit: 10,
        offset: 0
    })
    .getRequest(200)

    expect(articleResponse.articles[0].title).toEqual("Test Article 2")

    await api
    .path(`/articles/${slugID}`)
    .headers({Authorization : authToken})
    .deleteRequest(204)

})


test('Create, Update & Delete Article', async ({ api })=>{

    const createArticleResponse = await api
    .path('/articles')
    .headers({Authorization : authToken})
    .body({
        "article": {
            "title": "Test Article 2",
            "description": "Test Description 2",
            "body": "Test Body 2",
            "tagList": ["Test"]
        }
    })
    .postRequest(201)
    expect(createArticleResponse.article.title).toBe("Test Article 2")
    const slugId = createArticleResponse.article.slug;

    const updateArticleResponse = await api
    .path(`/articles/${slugId}`)
    .headers({Authorization : authToken})
    .body({
        "article": {
            "title": "Updated Test Article 2",
            "username":"lucifer",
            "description": "Updated Test Description 2",
            "body": "Updated Test Body 2",
            "tagList": ["Updated"]
        }
    })
    .putRequest(200)
    expect(updateArticleResponse.article.title).toBe("Updated Test Article 2")
    const updatedSlugID = updateArticleResponse.article.slug;
    expect(updateArticleResponse.article.description).toBe("Updated Test Description 2")
    expect(updateArticleResponse.article.body).toBe("Updated Test Body 2")
    expect(updateArticleResponse.article.tagList).toEqual(["Updated"])

    const articleResponse = await api
    .path(`/articles`)
    .headers({Authorization : authToken})
    .params({
        limit: 10,
        offset: 0
    })
    .getRequest(200)

    expect(articleResponse.articles[0].title).toEqual("Updated Test Article 2")

    await api
    .path(`/articles/${updatedSlugID}`)
    .headers({Authorization : authToken})
    .deleteRequest(204)

})