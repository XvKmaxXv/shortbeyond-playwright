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
})
