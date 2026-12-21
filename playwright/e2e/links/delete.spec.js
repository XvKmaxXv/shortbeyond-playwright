import {test,expect} from '../../support/fixtures'
import {getUserWithLink} from '../../support/factories/user'
import {gerarUlid} from '../../support/utils'
test.describe('DELETE /api/links/:id', () => {

    test('deve remover um link encurtado', async ({auth,links}) => {
        const user = getUserWithLink()
        await auth.createUser(user)
        const token = await auth.getToken(user)
        const linkId = await links.createAndReturnLinkId(user.link, token)
        const response = await links.removeLink(linkId,token)
        expect(response.status()).toBe(200)
        const body  = await response.json()
        expect(body.message).toBe('Link excluído com sucesso')
    })
    test('não deve remover quando o id não existe', async ({auth,links}) => {
        const user = getUserWithLink()
        await auth.createUser(user)
        const token = await auth.getToken(user)
        const linkId = gerarUlid()
        const response = await links.removeLink(linkId,token)
        expect(response.status()).toBe(404)
        const body  = await response.json()
        expect(body.message).toBe('Link não encontrado')
    })
    test('não deve deletar link quando o token nao for informado ', async ({ links }) => {
        const linkId = gerarUlid()
        const response = await links.removeLink(linkId)
        expect(response.status()).toBe(401)
        const { message } = await response.json()
        expect(message).toBe('Header Authorization é obrigatório')
    })
    // Swagger define 400; o padrão HTTP para falta de permissão seria 403
    test('não deve remover um link de outro usuário', async ({auth,links}) => {
        const userFirst = getUserWithLink()
        await auth.createUser(userFirst)
        const userSecond = getUserWithLink()
        await auth.createUser(userSecond)
        const tokenFirst = await auth.getToken(userFirst)
        const linkId = await links.createAndReturnLinkId(userFirst.link, tokenFirst)
        const tokenSecond = await auth.getToken(userSecond)
        const response = await links.removeLink(linkId,tokenSecond)
        expect(response.status()).toBe(400)
        const body  = await response.json()
        expect(body.message).toBe('acesso negado')
        const listResponse = await links.getLinks(tokenFirst)
        const { data } = await listResponse.json()
        expect(data.map(link => link.id)).toContain(linkId)
    })
    // Swagger documenta 400 para link não encontrado; a API retorna 404
    test('não deve remover o mesmo link duas vezes', async ({auth,links}) => {
        const user = getUserWithLink()
        await auth.createUser(user)
        const token = await auth.getToken(user)
        const linkId = await links.createAndReturnLinkId(user.link, token)
        const response = await links.removeLink(linkId,token)
        expect(response.status()).toBe(200)
        const body  = await response.json()
        expect(body.message).toBe('Link excluído com sucesso')
        const responseSecond = await links.removeLink(linkId,token)
        expect(responseSecond.status()).toBe(404)
        const bodySecond  = await responseSecond.json()
        expect(bodySecond.message).toBe('Link não encontrado')
    })
    // Swagger documenta 400 para id inválido; a API retorna 404
    test('não deve remover um link com id em formato inválido', async ({auth,links}) => {
        const user = getUserWithLink()
        await auth.createUser(user)
        const token = await auth.getToken(user)
        const response = await links.removeLink('LinkInvalido',token)
        expect(response.status()).toBe(404)
        const body  = await response.json()
        expect(body.message).toBe('Link não encontrado')
    })
    // BUG: a API retorna o erro interno da biblioteca JWT, em inglês, em vez da mensagem do contrato
    test.fail('nao deve deletar quando um token invalido e informado', async ({ auth,links }) => {
        const user = getUserWithLink()
        await auth.createUser(user)
        const token = 'dfkasmksamdksamkdsamkdsaksdak'
        const response = await links.removeLink(user.link, token)
        expect(response.status()).toBe(401)
        const { message } = await response.json()
        expect(message).toBe('Token expirado ou malformado')
    })
})
