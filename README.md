# Altaa Multi-Tenant Platform

Plataforma multi-tenant desenvolvida para o desafio técnico da Altaa. Implementa gestão de empresas com sistema de convites, autenticação JWT e controle granular de permissões.

## Stack

**Backend:**

- Node.js 20 + Express
- Prisma ORM + PostgreSQL
- JWT (httpOnly cookies)
- TypeScript

**Frontend:**

- Next.js 14 (App Router)
- TypeScript + Tailwind CSS
- Axios

**Infra:**

- Docker + Docker Compose
- Jest (testes E2E)

## Requisitos

- Docker & Docker Compose

**Apenas isso!** Não é necessário instalar Node.js, npm ou qualquer outra dependência localmente. Tudo roda via Docker.

## Como rodar

### 🚀 Setup Automático (Recomendado)

```bash
# Execute o script de setup - faz tudo automaticamente!
./setup.sh
```

**Pronto!** Todos os serviços estão rodando:
- ✅ PostgreSQL inicializado
- ✅ Backend compilado e rodando
- ✅ Frontend compilado e rodando
- ✅ Migrations executadas
- ✅ Banco populado com dados de teste

Acesse:
- 🌐 **Frontend:** http://localhost:3000
- 🔌 **Backend API:** http://localhost:3001
- 📚 **API Docs:** http://localhost:3001/api-docs

### 📦 Setup Manual (Docker Compose)

```bash
# Construir e iniciar todos os serviços
docker compose up -d --build

# Ver logs em tempo real
docker compose logs -f
```

### 🛠️ Comandos úteis

```bash
# Ver logs de todos os serviços
docker compose logs -f

# Ver logs apenas do backend
docker compose logs -f backend

# Ver logs apenas do frontend
docker compose logs -f frontend

# Parar todos os serviços
docker compose down

# Parar e remover volumes (reseta o banco)
docker compose down -v

# Reiniciar serviços
docker compose restart

# Rebuild e reiniciar
docker compose up -d --build

# Executar comando no container do backend
docker compose exec backend <comando>

# Exemplos de comandos úteis:
docker compose exec backend npm test                    # Rodar testes
docker compose exec backend npx prisma studio           # Abrir Prisma Studio
docker compose exec backend npx prisma migrate dev      # Criar nova migration
docker compose exec backend npm run prisma:seed         # Re-executar seed
```

## Estrutura

```
.
├── prisma/
│   ├── schema.prisma       # Models do banco
│   └── seed.ts             # Dados de teste
├── src/
│   ├── controllers/        # Request handlers
│   ├── services/           # Business logic
│   │   ├── middlewares/        # Middlewares (auth, RBAC, errors)
│   │   ├── routes/             # Definição de rotas
│   │   ├── lib/                # Utilitários (JWT, Prisma, Errors)
│   │   ├── __tests__/          # Testes unitários
│   │   └── server.ts           # Ponto de entrada
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/                # Páginas Next.js (App Router)
│   │   │   ├── login/
│   │   │   ├── signup/
│   │   │   ├── dashboard/
│   │   │   └── company/[id]/
│   │   ├── contexts/           # React Contexts (Auth)
│   │   ├── lib/                # API client
│   │   └── styles/             # Estilos globais
│   └── package.json
├── docker-compose.yml
└── README.md
```

## 🔐 Autenticação e Autorização

### Autenticação

- **JWT** armazenado em cookie `httpOnly` (seguro contra XSS)
- Senhas hashadas com **bcrypt** (salt rounds: 10)
- Expiração de token: 7 dias
- Middleware `authenticate` valida todas as rotas protegidas

### Autorização (RBAC)

| Papel  | Permissões                                              |
| ------ | ------------------------------------------------------- |
| OWNER  | Todas (criar/editar/remover empresa, gerenciar membros) |
| ADMIN  | Convidar/remover MEMBER, editar dados da empresa        |
| MEMBER | Leitura, alternar entre empresas                        |

**Regras especiais:**

- Empresa nunca fica sem OWNER
- ADMIN não pode remover OWNER
- Usuário removido tem `activeCompanyId` limpo automaticamente

## 📡 API Endpoints

### Autenticação

- `POST /auth/signup` - Criar conta
- `POST /auth/login` - Login
- `POST /auth/logout` - Logout
- `GET /auth/me` - Obter usuário atual
- `POST /auth/accept-invite` - Aceitar convite

### Empresas

- `POST /company` - Criar empresa
- `GET /companies` - Listar empresas do usuário (paginado)
- `POST /company/:id/select` - Definir empresa ativa
- `GET /company/:id` - Detalhes da empresa + membros
- `POST /company/:id/invite` - Convidar usuário
- `DELETE /company/:id/member/:membershipId` - Remover membro

## Testes

```bash
npm run test:e2e
```

38 testes E2E cobrindo auth, empresas, membros e RBAC.

## 👤 Contas de Teste

Após executar o seed (`npm run prisma:seed` ou `./setup.sh`), você terá acesso às seguintes contas:

| Email              | Senha       | Papel(is)                                         |
| ------------------ | ----------- | ------------------------------------------------- |
| **john@altaa.ai**  | password123 | OWNER da Altaa Digital                            |
| **jane@altaa.ai**  | password123 | ADMIN da Altaa Digital, OWNER da Tech Innovations |
| **bob@altaa.ai**   | password123 | MEMBER da Altaa Digital, OWNER da StartupCo       |
| **alice@altaa.ai** | password123 | ADMIN da Tech Innovations                         |

## 🗄️ Banco de Dados

### Modelos

- **User**: Usuário do sistema
- **Company**: Empresa
- **Membership**: Relacionamento usuário-empresa com role
- **Invite**: Convites pendentes

### Multi-tenancy

Todos os dados são isolados por `companyId`:

- Queries sempre filtram por empresa ativa do usuário
- Middleware `requireCompanyMembership` valida acesso

### Migrations

```bash
# Criar nova migration
npx prisma migrate dev --name migration_name

# Aplicar migrations em produção
npx prisma migrate deploy

# Resetar banco (desenvolvimento)
npx prisma migrate reset
```

## 🐳 Docker

### Serviços

- **postgres**: PostgreSQL 16
- **backend**: API Node.js (porta 3001)

### Comandos úteis

```bash
# Iniciar serviços
docker-compose up -d

# Ver logs
docker-compose logs -f backend

# Parar serviços
docker-compose down

# Reconstruir imagens
docker-compose up --build
```

## Decisões de Arquitetura

**Por que Prisma?**

- Type-safety out of the box
- Migrations são uma mão na roda
- Client gerado facilita muito a vida

**Por que cookies httpOnly?**

- Aprendi da forma difícil que localStorage + XSS = problema
- Cookie httpOnly é mais seguro pra JWT

**Estrutura em camadas**

- Controllers só cuidam de request/response
- Services têm a lógica de negócio
- Mantém tudo organizado e testável

**Multi-tenancy**

- Row-level isolation via companyId
- Todo query filtra pela empresa ativa
- Middleware valida membership antes de qualquer operação

### 🐳 Comandos Docker Úteis

```bash
# Ver logs de todos os serviços
docker-compose logs -f

# Ver logs apenas do frontend
docker-compose logs -f frontend

# Ver logs apenas do backend
docker-compose logs -f backend

# Parar todos os serviços
docker-compose down

# Reconstruir imagens
docker-compose up --build

# Limpar e reiniciar tudo
docker-compose down -v
docker-compose up --build
```

### 🔗 Links Rápidos

- **Aplicação Frontend**: http://localhost:3000
- **Swagger UI**: http://localhost:3001/api-docs
- **Especificação OpenAPI**: http://localhost:3001/api-docs.json
- **Health Check**: http://localhost:3001/health

## 🧪 Testes

### Executar Testes E2E

```bash
# Todos os testes E2E
npm run test:e2e

# Todos os testes (unitários + E2E)
npm test

# Testes com coverage
npm run test:coverage

# Modo watch
npm run test:watch
```

### Cobertura de Testes

- **4 suites de testes E2E**: auth, company, members, health
- **50+ cenários de teste**: cobrindo todos os fluxos principais
- **Validação completa**: autenticação, RBAC, multi-tenancy, CRUD

## 📄 Licença

MIT
