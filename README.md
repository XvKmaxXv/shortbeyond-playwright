# ShortBeyond: testes de API e performance

![API Tests](https://github.com/matheus-peyerl/shortbeyond-playwright/actions/workflows/api-tests.yml/badge.svg?branch=main)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=flat-square&logo=playwright&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Artillery](https://img.shields.io/badge/Artillery-1E1E1E?style=flat-square&logo=artillery&logoColor=white)
![Faker](https://img.shields.io/badge/Faker-0F172A?style=flat-square)
![Bruno](https://img.shields.io/badge/Bruno-F4AA41?style=flat-square&logo=bruno&logoColor=black)

Automação de **testes de API** com Playwright e **testes de performance** com Artillery para a ShortBeyond, uma API de encurtamento de links com cadastro, login e gestão de links.

> Projeto de estudo desenvolvido no curso **[Playwright Além da Interface](https://www.udemy.com/course/playwright-alem-da-interface/)** , do **Fernando Papito** (Udemy). A API testada e a base do projeto vêm do curso; a automação foi feita por mim.

## Sumário

- [Stack](#stack)
- [Cenários cobertos](#cenários-cobertos)
- [Testes de performance](#testes-de-performance)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Como rodar](#como-rodar)
- [CI/CD](#cicd)
- [Boas práticas aplicadas](#boas-práticas-aplicadas)
- [Além do curso](#além-do-curso)

## Stack

| Ferramenta | Uso                                                    |
| ---------- | ------------------------------------------------------ |
| Playwright | Testes de API (`request`)                              |
| JavaScript | Linguagem dos testes                                   |
| Faker      | Geração de massa de dados                              |
| Artillery  | Testes de carga e de pico                              |
| Bruno      | Coleção de requisições para explorar a API manualmente |
| dotenv     | Configuração por variáveis de ambiente                 |
| Prettier   | Formatação do código, conferida no CI                  |

## Cenários cobertos

**32 testes de API** para todas as rotas, cobrindo caminho feliz, cenários negativos e **autorização**. Os resultados esperados seguem o contrato da API (Swagger).

### Autenticação

| Endpoint                  | Cenários                                                                                                                    |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `POST /api/auth/register` | Cadastro com sucesso · e-mail já em uso · e-mail inválido · nome não informado · senha não informada · e-mail não informado |
| `POST /api/auth/login`    | Login com sucesso · senha incorreta · e-mail não cadastrado · e-mail não informado · senha não informada                    |

### Links

| Endpoint                | Cenários                                                                                              |
| ----------------------- | ----------------------------------------------------------------------------------------------------- |
| `POST /api/links`       | Encurtar link com sucesso · URL original não informada · título não informado · URL original inválida |
| `GET /api/links`        | Lista de links do usuário · lista vazia                                                               |
| `DELETE /api/links/:id` | Remover link · id inexistente · mesmo link removido duas vezes · id em formato inválido               |

### Autorização

| Cenário                                                | Rotas                               | Resultado esperado                                                           |
| ------------------------------------------------------ | ----------------------------------- | ---------------------------------------------------------------------------- |
| Sem token                                              | `POST`, `GET` e `DELETE /api/links` | 401 · "Header Authorization é obrigatório"                                   |
| Token sem o prefixo `Bearer`                           | `GET /api/links`                    | 401 · "Use o formato: Bearer <token>"                                        |
| Token inválido (texto qualquer ou assinatura alterada) | `POST`, `GET` e `DELETE /api/links` | 401 · "Token expirado ou malformado" ⚠️ ver [Além do curso](#além-do-curso)  |
| Remover link de outro usuário                          | `DELETE /api/links/:id`             | Bloqueado com 400 · "acesso negado", e o link continua existindo para o dono |
| Listar links de outro usuário                          | `GET /api/links`                    | 200 · lista vazia, enquanto o dono continua vendo o próprio link             |

### Saúde da API

| Endpoint      | Cenários                 |
| ------------- | ------------------------ |
| `GET /health` | API online e respondendo |

## Testes de performance

Scripts do Artillery em `performance/tests`, com massa de 5.000 usuários em `performance/data/usuarios.csv`.

| Script              | O que testa                                                                                                      |
| ------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `health.yaml`       | Disponibilidade da API sob carga constante                                                                       |
| `pre-cadastro.yaml` | Carga inicial de usuários a partir do CSV                                                                        |
| `cadastro.yaml`     | Cadastro com sucesso e com e-mail duplicado                                                                      |
| `login.yaml`        | Login com sucesso e com senha incorreta                                                                          |
| `spike.yaml`        | Teste de pico: aquecimento, rampa até 20 req/s, pico de 100 req/s, queda e recuperação, criando e listando links |

Os relatórios de execução ficam em `performance/reports`.

## Estrutura do projeto

```
shortbeyond-playwright/
├── playwright/
│   ├── e2e/
│   │   ├── auth/          # Cadastro e login
│   │   ├── links/         # Criar, listar e remover links
│   │   └── health.spec.js
│   └── support/
│       ├── services/      # Camada de serviço por recurso (auth, links)
│       ├── factories/     # Massa de dados com Faker
│       ├── fixtures/      # Fixtures que injetam os serviços nos testes
│       └── utils.js
├── performance/
│   ├── tests/             # Scripts do Artillery
│   ├── data/              # Massa de usuários (CSV)
│   └── reports/           # Relatórios gerados
├── docs/                  # Coleção do Bruno
├── .github/workflows/     # Pipeline de CI
├── docker-compose.yml     # API e banco para os testes
├── .env.example
└── playwright.config.js
```

## Como rodar

### Pré-requisitos

- [Node.js](https://nodejs.org/) 22.13 ou superior
- [Yarn](https://yarnpkg.com/)
- [Docker](https://www.docker.com/) com Docker Compose

### Instalação

```bash
git clone https://github.com/matheus-peyerl/shortbeyond-playwright.git
cd shortbeyond-playwright
yarn install
cp .env.example .env
```

### Subir a API

A API e o banco sobem com Docker, a partir das imagens públicas do curso:

```bash
docker compose up -d --wait
```

A API fica em `http://localhost:3333`. Para derrubar: `docker compose down`.

### Testes de API

```bash
# Todos os testes
yarn test

# Só um grupo
yarn playwright test playwright/e2e/auth

# Só os testes de links
yarn playwright test playwright/e2e/links

# Abrir o relatório HTML
yarn report
```

### Testes de performance

```bash
yarn artillery run performance/tests/health.yaml
yarn artillery run performance/tests/spike.yaml --output performance/reports/spike.json
```

### Variáveis de ambiente

| Variável   | Descrição  | Exemplo                 |
| ---------- | ---------- | ----------------------- |
| `BASE_API` | URL da API | `http://localhost:3333` |

## CI/CD

Os testes de API rodam no **GitHub Actions** a cada push e pull request na `main`: o workflow sobe a API e o banco com Docker, espera a API responder e executa a suíte. O relatório HTML fica disponível como artefato de cada execução, na aba **Actions**.

## Boas práticas aplicadas

- **Camada de serviço** (`services/`): os testes chamam `auth.login()` e `links.create()` em vez de montar requisições, o que deixa os specs curtos e legíveis
- **Fixtures** do Playwright que injetam os serviços em cada teste
- **Factories com Faker**: cada teste cria a própria massa, sem dependência entre cenários
- **Cenários negativos** para cada endpoint, não só o caminho feliz
- **Esperado vindo do contrato**: status e mensagens conferidos contra o Swagger da API
- **Verificação do efeito, não só da resposta**: nos testes de autorização, o teste confere que o link continua existindo para o dono
- **Bugs documentados com `test.fail`**: o comportamento errado fica registrado no código, com comentário, sem deixar o CI vermelho
- URL da API fora do código, em variável de ambiente

## Além do curso

Por conta própria, acrescentei:

- **Testes de autorização**: acesso sem token, token inválido, token sem `Bearer` e isolamento entre usuários
- **Exploração da API contra o contrato (Swagger)**, com conferência dos dados direto no banco
- **CI no GitHub Actions**, subindo a API e o banco com Docker a cada push
- Refatoração da camada de serviço (token opcional) e padronização dos specs

### Achados

| Tipo           | Descrição                                                                                                                                                                                                                                                                                                                                                                                          |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 🐞 Bug         | Com token inválido, a API responde 401 corretamente, mas a mensagem é o erro interno da biblioteca de JWT, em inglês ("token is malformed: token contains an invalid number of segments" ou "token signature is invalid: signature is invalid"), em vez de "Token expirado ou malformado", como define o Swagger. Acontece em todas as rotas protegidas. Os testes estão marcados com `test.fail`. |
| ⚠️ Divergência | `DELETE /api/links/:id` responde **404** ("Link não encontrado") para link inexistente, já removido ou com id em formato inválido, mas o Swagger documenta **400** para esses casos. Os testes seguem o comportamento real, com comentário.                                                                                                                                                        |
| 💡 Melhoria    | Ao tentar remover o link de outro usuário, a API bloqueia corretamente e responde 400 ("acesso negado"), conforme o Swagger. Sugestão: usar 403, o padrão HTTP para falta de permissão.                                                                                                                                                                                                            |

---

Feito por **Matheus Peyerl** · [LinkedIn](https://www.linkedin.com/in/matheus-peyerl) · [GitHub](https://github.com/matheus-peyerl)
