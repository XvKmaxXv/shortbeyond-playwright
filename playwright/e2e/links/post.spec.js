import { expect, test } from '../../support/fixtures'

import { getUserWithLink } from '../../support/factories/user'

test.describe('POST /api/links', () => {
    let user
    let token

    test.beforeEach(async ({ auth }) => {

        user = getUserWithLink()
        await auth.createUser(user)
        token = await auth.getToken(user)

    })

    test('deve encurtar um novo link', async ({ links }) => {
        const response = await links.createLink(user.link, token)
        expect(response.status()).toBe(201)
        const { data, message } = await response.json()

        expect(data).toHaveProperty('id')
        expect(data).toHaveProperty('original_url', user.link.original_url)
        expect(data).toHaveProperty('title', user.link.title)
        expect(data.short_code).toMatch(/^[a-zA-Z0-9]{5}$/)
        expect(message).toBe('Link criado com sucesso')
    })

    test('não deve encurtar quando a URL original não é informada', async ({ links }) => {
        const response = await links.createLink({ ...user.link, original_url: '' }, token)
        expect(response.status()).toBe(400)
        const { message } = await response.json()

        expect(message).toBe('O campo \'OriginalURL\' é obrigatório')
    })


    test('não deve encurtar quando o título não é informado', async ({ links }) => {

        const response = await links.createLink({ ...user.link, title: '' }, token)
        expect(response.status()).toBe(400)
        const { message } = await response.json()

        expect(message).toBe('O campo \'Title\' é obrigatório')

    })

    test('não deve encurtar quando a URL original é inválida', async ({ links }) => {

        const response = await links.createLink({ ...user.link, original_url: 'teste@teste.com.br' }, token)
        expect(response.status()).toBe(400)
        const { message } = await response.json()

        expect(message).toBe('O campo \'OriginalURL\' deve ser uma URL válida')

    })

    test('não deve criar link quando o token nao for informado ', async ({ links }) => {
        const response = await links.createLink(user.link)
        expect(response.status()).toBe(401)
        const { message } = await response.json()
        expect(message).toBe('Header Authorization é obrigatório')
    })
    // BUG: a API retorna o erro interno da biblioteca JWT, em inglês, em vez da mensagem do contrato
    test.fail('nao deve encurtar quando um token invalido e informado', async ({ links }) => {
        token = 'dfkasmksamdksamkdsamkdsaksdak'
        const response = await links.createLink(user.link, token)
        expect(response.status()).toBe(401)
        const { message } = await response.json()
        expect(message).toBe('Token expirado ou malformado')
    })
    // BUG: a API retorna o erro interno da biblioteca JWT, em inglês, em vez da mensagem do contrato
    test.fail('não deve criar link quando o token esta incorreto ', async ({ links }) => {
        const [header, payload, assinatura] = token.split('.')
        const novoChar = assinatura[0] === 'a' ? 'b' : 'a'
        const tokenAlterado = `${header}.${payload}.${novoChar}${assinatura.slice(1)}`
        const response = await links.createLink(user.link, tokenAlterado)
        expect(response.status()).toBe(401)
        const { message } = await response.json()
        expect(message).toBe('Header Authorization é obrigatório')
    })
    test('não deve listar links quando o token é enviado sem o Bearer', async ({ auth, request }) => {
        const user = getUserWithLink()
        await auth.createUser(user)
        const token = await auth.getToken(user)
        const response = await request.get('/api/links', {
            headers: { Authorization: token }
        })
        expect(response.status()).toBe(401)
        const { message } = await response.json()
        expect(message).toBe('Use o formato: Bearer <token>')
    })

})
