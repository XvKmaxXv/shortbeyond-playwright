import { expect, test } from '../../support/fixtures'
import {getUser} from '../../support/factories/user'
import {authService} from '../../support/services/auth'


test.describe('Post /auth/register', () => {
    let auth

    test.beforeEach(({request})=>{
        auth = authService(request)
    })

    test('deve cadastrar um novo usuario', async ({ auth }) => {
 
        const user = getUser()

        const response =  await auth.createUser(user)

        expect(response.status()).toBe(201)
        const responseBody = await response.json()
        //expect(responseBody.message).toBe('Usuário cadastrado com sucesso!')
        expect(responseBody).toHaveProperty('message', 'Usuário cadastrado com sucesso!')
        expect(responseBody.user).toHaveProperty('id')
        expect(responseBody.user).toHaveProperty('name', user.name)
        expect(responseBody.user).toHaveProperty('email', user.email)
        expect(responseBody.user).not.toHaveProperty('password')
    })

    test('nao deve cadastrar quando o email ja estiver em uso', async ({ auth }) => {
        const user = getUser()

        const preCondition = await auth.createUser(user)
        expect(preCondition.status()).toBe(201)
        const response = await auth.createUser(user)

        expect(response.status()).toBe(400)

        const responseBody = await response.json()
        //expect(responseBody.message).toBe('Usuário cadastrado com sucesso!')
        expect(responseBody).toHaveProperty('message', 'Este e-mail já está em uso. Por favor, tente outro.')

    })

    test('nao deve cadastrar quando o email é incorreto', async ({ auth }) => {
        const user = {
            name: 'Matheus',
            email: 'matheus.com',
            password: 'pwd123'
        }

        const response =  await auth.createUser(user)


        expect(response.status()).toBe(400)

        const responseBody = await response.json()
        //expect(responseBody.message).toBe('Usuário cadastrado com sucesso!')
        expect(responseBody).toHaveProperty('message', 'O campo \'Email\' deve ser um email válido')

    })

    test('nao deve cadastrar quando o nome nao é informado', async ({ auth }) => {
        const user = {
            email: 'matheus@email.com',
            password: 'pwd123'
        }

        const response =  await auth.createUser(user)
        expect(response.status()).toBe(400)

        const responseBody = await response.json()
        //expect(responseBody.message).toBe('Usuário cadastrado com sucesso!')
        expect(responseBody).toHaveProperty('message', 'O campo \'Name\' é obrigatório')

    })

    test('nao deve cadastrar quando o senha nao é informado', async ({ auth }) => {
        const user = {
            name: 'Matheus',
            email: 'matheus@gmail.com'
            
        }

        const response =  await auth.createUser(user)

        expect(response.status()).toBe(400)

        const responseBody = await response.json()
        //expect(responseBody.message).toBe('Usuário cadastrado com sucesso!')
        expect(responseBody).toHaveProperty('message', 'O campo \'Password\' é obrigatório')

    })

    test('nao deve cadastrar quando o email nao é informado', async ({ auth }) => {
        const user = {
            name: 'Matheus',
            password: 'pwd123' 
            
        }

        const response =  await auth.createUser(user)

        expect(response.status()).toBe(400)

        const responseBody = await response.json()
        //expect(responseBody.message).toBe('Usuário cadastrado com sucesso!')
        
        expect(responseBody).toHaveProperty('message', 'O campo \'Email\' é obrigatório')

    })
})
