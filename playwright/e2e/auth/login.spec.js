import {test , expect} from '../../support/fixtures'
import {getUser} from '../../support/factories/user'

test.describe('POST /api/auth/login' , () =>{

    test('deve fazer o login com sucesso' ,  async ({auth})=> {

        const user = getUser()
        const respCreate = await auth.createUser(user)
        expect(respCreate.status()).toBe(201)

        const response  = await auth.login(user)
        expect(response.status()).toBe(200)

        const body = await response.json()
        expect(body).toHaveProperty('message' , 'Login realizado com sucesso')
        expect(body.data).toHaveProperty('token')
        expect(body.data.user).toHaveProperty('id')
        expect(body.data.user).toHaveProperty('name' , user.name)
        expect(body.data.user).toHaveProperty('email' , user.email)
        expect(body.data.user).not.toHaveProperty('password')

    })

    test ('não deve logar com senha incorreta' , async ({auth})=>{

        const user = getUser()
        const respCreate = await auth.createUser(user)
        expect(respCreate.status()).toBe(201)

        const response  = await auth.login({...user,password:'1235'})
        expect(response.status()).toBe(401)
        const body = await response.json()
        expect(body).toHaveProperty('message' , 'Credenciais inválidas')


    })

    test ('não deve logar com e-mail não cadastrado' , async ({auth})=>{
        const user = {
            email: 'matheus@email.com.rb' ,
            password: '12345'
        }

        const response  = await auth.login(user)
        expect(response.status()).toBe(401)
        const body = await response.json()
        expect(body).toHaveProperty('message' , 'Credenciais inválidas')


    })

    test ('não deve logar quando o e-mail não é informado' , async ({auth})=>{
        const user = {
            password: '12345'
        }

        const response  = await auth.login(user)
        expect(response.status()).toBe(400)
        const body = await response.json()
        expect(body).toHaveProperty('message' , 'O campo \'Email\' é obrigatório')


    })

    test ('não deve logar quando a senha não é informada' , async ({auth})=>{
        const user = {
            email: 'matheus@email.com.rb' 
        }

        const response  = await auth.login(user)
        expect(response.status()).toBe(400)
        const body = await response.json()
        expect(body).toHaveProperty('message' , 'O campo \'Password\' é obrigatório')


    })
})

