# Playwright Além da Interface

![API Tests](https://github.com/XvKmaxXv/shortbeyond-playwright/actions/workflows/api-tests.yml/badge.svg)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=flat-square&logo=playwright&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Artillery](https://img.shields.io/badge/Artillery-1E1E1E?style=flat-square&logo=artillery&logoColor=white)
![Faker](https://img.shields.io/badge/Faker-0F172A?style=flat-square)
![Bruno](https://img.shields.io/badge/Bruno-F4AA41?style=flat-square&logo=bruno&logoColor=black)

Automação de **testes de API** com Playwright e **testes de performance** com Artillery para a ShortBeyond, uma API de encurtamento de links com cadastro, login e gestão de links.

> Projeto de estudo desenvolvido no curso **[Playwright Além da Interface](https://www.udemy.com/)** (Udemy). A API testada e a base do projeto vêm do curso; a automação foi feita por mim.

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

| Ferramenta | Uso |
| --- | --- |
| Playwright | Testes de API (`request`) |
| JavaScript | Linguagem dos testes |
| Faker | Geração de massa de dados |
| Artillery | Testes de carga e de pico |
| Bruno | Coleção de requisições para explorar a API manualmente |
| dotenv | Configuração por variáveis de ambiente |

## Cenários cobertos

**20 testes de API**, entre caminho feliz e cenários negativos.

### Autenticação

| Endpoint | Cenários |
| --- | --- |
| `POST /auth/register` | Cadastro com sucesso · e-mail já em uso · e-mail inválido · nome não informado · senha não informada · e-mail não informado |
| `POST /auth/login` | Login com sucesso · senha incorreta · e-mail não cadastrado · e-mail não informado · senha não informada |

### Links

| Endpoint | Cenários |
| --- | --- |
| `POST /api/links` | Encurtar link com sucesso · URL original não informada · título não informado · URL original inválida |
| `GET /api/links` | Lista de links do usuário · lista vazia |
| `DELETE /api/links/:id` | Remover link · id inexistente |

### Saúde da API

| Endpoint | Cenários |
| --- | --- |
| `GET /health` | API online e respondendo |

## Testes de performance

Scripts do Artillery em `performance/tests`, com massa de 5.000 usuários em `performance/data/usuarios.csv`.

| Script | O que testa |
| --- | --- |
| `health.yaml` | Disponibilidade da API sob carga constante |
| `pre-cadastro.yaml` | Carga inicial de usuários a partir do CSV |
| `cadastro.yaml` | Cadastro com sucesso e com e-mail duplicado |
| `login.yaml` | Login com sucesso e com senha incorreta |
| `spike.yaml` | Teste de pico: aquecimento, rampa até 20 req/s, pico de 100 req/s, queda e recuperação, criando e listando links |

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

- [Node.js](https://nodejs.org/) 20 ou superior
- [Yarn](https://yarnpkg.com/)
- [Docker](https://www.docker.com/) com Docker Compose

### Instalação

```bash
git clone https://github.com/XvKmaxXv/shortbeyond-playwright.git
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
npx playwright test playwright/e2e/auth

# Abrir o relatório HTML
yarn report
```

### Testes de performance

```bash
npx artillery run performance/tests/health.yaml
npx artillery run performance/tests/spike.yaml --output performance/reports/spike.json
```

### Variáveis de ambiente

| Variável | Descrição | Exemplo |
| --- | --- | --- |
| `BASE_API` | URL da API | `http://localhost:3333` |

## CI/CD

Os testes de API rodam no **GitHub Actions** a cada push e pull request na `main`: o workflow sobe a API e o banco com Docker, espera a API responder e executa a suíte. O relatório HTML fica disponível como artefato de cada execução, na aba **Actions**.

## Boas práticas aplicadas

- **Camada de serviço** (`services/`): os testes chamam `auth.login()` e `links.create()` em vez de montar requisições, o que deixa os specs curtos e legíveis
- **Fixtures** do Playwright que injetam os serviços em cada teste
- **Factories com Faker**: cada teste cria a própria massa, sem dependência entre cenários
- **Cenários negativos** para cada endpoint, não só o caminho feliz
- URL da API fora do código, em variável de ambiente


---

Feito por **Matheus Peyerl** · [LinkedIn](https://www.linkedin.com/in/matheus-peyerl) · [GitHub](https://github.com/XvKmaxXv)
