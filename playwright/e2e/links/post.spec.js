import { expect, test } from '../../support/fixtures'

import { getUserWithLink } from '../../support/factories/user'

test.describe('Post /api/links', () => {
    const user = getUserWithLink()
    let token

    test.beforeEach(async ({ auth }) => {
        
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

    test('Nao deve encurtar quando a url original nao e informada' , async ({links})=> {
        const response = await links.createLink({...user.link, original_url: ''}, token)
        expect(response.status()).toBe(400)
        const { message } = await response.json()

        expect(message).toBe('O campo \'OriginalURL\' é obrigatório')
    })

    
    test('Nao deve encurtar quando  o titulo nao e informada' , async ({links})=> {

        const response = await links.createLink({...user.link, title: ''}, token)
        expect(response.status()).toBe(400)
        const { message } = await response.json()
        console.log(message)

        expect(message).toBe('O campo \'Title\' é obrigatório')

    })

    test('Nao deve encurtar quando a url original e invalido' , async ({links})=> {

        const response = await links.createLink({...user.link, original_url: 'teste@teste.com.br'}, token)
        expect(response.status()).toBe(400)
        const { message } = await response.json()

        expect(message).toBe('O campo \'OriginalURL\' deve ser uma URL válida')

    })

})
