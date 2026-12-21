import {test, expect} from '../../support/fixtures'
import { getUser, getUserWithLinks } from '../../support/factories/user'
test.describe('GET /api/links' , ()=> {
    test('deve retornar a lista de links encurtados do usuário', async ({auth, links}) => {
        const user = getUserWithLinks(5)
        await auth.createUser(user)
        const token = await auth.getToken(user)
        for (const link of user.links) {
            await links.createLink(link,token)
        }
        const response = await links.getLinks(token) 
        expect(response.status()).toBe(200)
        const body = await response.json()
        expect(body.message).toBe('Links Encurtados')
        expect(body.count).toBe(user.links.length)
        expect(Array.isArray(body.data)).toBeTruthy()
        for (const [index,link] of body.data.entries()) {
            expect(link).toHaveProperty('id')
            expect(link).toHaveProperty('original_url', user.links[index].original_url)
            expect(link).toHaveProperty('short_code')
            expect(link).toHaveProperty('title', user.links[index].title)
            expect(link.short_code).toMatch(/^[a-zA-Z0-9]{5}$/)
        }
    })
    test('deve retornar uma lista vazia', async ({auth, links}) => {
        const user = getUserWithLinks(0)
        await auth.createUser(user)
        const token = await auth.getToken(user)
        const response = await links.getLinks(token)
        expect(response.status()).toBe(200)
        const body = await response.json()
        expect(body.count).toBe(0)
        expect(body.data).toHaveLength(0)
        expect(body.message).toBe('Links Encurtados')
    })
    test('não deve listar link quando o token nao for informado ', async ({ links }) => {
        const response = await links.getLinks()
        expect(response.status()).toBe(401)
        const { message } = await response.json()
        expect(message).toBe('Header Authorization é obrigatório')
    })
    test('não deve listar um link de outro usuário', async ({ auth, links }) => {
        const userFirst = getUserWithLinks(1)
        await auth.createUser(userFirst)
        const tokenFirst = await auth.getToken(userFirst)
        const userSecond = getUser()
        await auth.createUser(userSecond)
        const tokenSecond = await auth.getToken(userSecond)
        const createResponse = await links.createLink(userFirst.links[0], tokenFirst)
        expect(createResponse.status()).toBe(201)
        const responseSecond = await links.getLinks(tokenSecond)
        expect(responseSecond.status()).toBe(200)
        const body = await responseSecond.json()
        expect(body.message).toBe('Links Encurtados')
        expect(body.count).toBe(0)
        expect(body.data).toHaveLength(0)
        const responseFirst = await links.getLinks(tokenFirst)
        const bodyFirst = await responseFirst.json()
        expect(bodyFirst.data).toHaveLength(1)
    })
    // BUG: a API retorna o erro interno da biblioteca JWT, em inglês, em vez da mensagem do contrato
    test.fail('nao deve listar quando um token invalido e informado', async ({ links }) => {
        const token = 'dfkasmksamdksamkdsamkdsaksdak'
        const response = await links.getLinks(token)
        expect(response.status()).toBe(401)
        const { message } = await response.json()
        expect(message).toBe('Token expirado ou malformado')
    })

})
