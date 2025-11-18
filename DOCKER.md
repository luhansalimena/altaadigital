# 🐳 Guia Docker - Altaa Multi-Tenant

## ✨ Arquitetura 100% Docker

Tudo roda via Docker! Não é necessário instalar Node.js, npm ou qualquer dependência localmente.

## 🚀 Quick Start

### Opção 1: Script Automático (Recomendado)

```bash
./setup.sh
```

### Opção 2: Docker Compose Direto

```bash
# Construir e iniciar todos os serviços
docker compose up -d --build

# Ver logs em tempo real
docker compose logs -f
```

**Pronto!** Acesse:

- 🌐 Frontend: http://localhost:3000
- 🔌 Backend: http://localhost:3001
- 📚 Swagger: http://localhost:3001/api-docs

O backend automaticamente:

- ✅ Aguarda PostgreSQL ficar pronto
- ✅ Gera Prisma Client
- ✅ Executa migrations
- ✅ Popula banco com dados de teste (seed)
- ✅ Inicia servidor com hot-reload

## 📦 Containers

### 1. **altaa_postgres** (PostgreSQL 16)

- Porta: 5432
- Database: altaa_db
- User: postgres
- Password: postgres

### 2. **altaa_backend** (Node.js 20)

- Porta: 3001
- Framework: Express + Prisma
- Modo: Desenvolvimento com hot-reload
- Auto-inicialização: migrations + seed + dev server
- Volume montado: código sincronizado em tempo real

### 3. **altaa_frontend** (Next.js 14)

- Porta: 3000
- Framework: Next.js App Router
- Modo: Desenvolvimento com hot-reload
- Volume montado: código sincronizado em tempo real

## 🔧 Comandos Úteis

### Ver logs

```bash
# Todos os serviços
docker-compose logs -f

# Apenas frontend
docker-compose logs -f frontend

# Apenas backend
docker-compose logs -f backend

# Últimas 50 linhas
docker-compose logs --tail=50 backend
```

### Gerenciar containers

```bash
# Ver status
docker-compose ps

# Parar todos
docker-compose down

# Parar e remover volumes (limpa dados)
docker-compose down -v

# Reconstruir imagens
docker-compose up --build -d

# Reconstruir apenas um serviço
docker-compose up --build -d backend
docker-compose up --build -d frontend
```

### Executar comandos dentro dos containers

```bash
# Shell no backend
docker-compose exec backend sh

# Shell no frontend
docker-compose exec frontend sh

# Prisma Studio (GUI para o banco)
docker-compose exec backend npx prisma studio

# Ver migrations
docker-compose exec backend npx prisma migrate status

# Resetar banco (desenvolvimento)
docker-compose exec backend npx prisma migrate reset
```

### Inspecionar containers

```bash
# Estatísticas de uso (CPU, RAM)
docker stats

# Inspecionar rede
docker network inspect altaadigital_altaa_network

# Inspecionar volumes
docker volume ls
docker volume inspect altaadigital_postgres_data
```

## 🔐 Contas de Teste (Seed)

Após executar `npx prisma db seed`, as seguintes contas estarão disponíveis:

| Email          | Senha       | Empresa                          | Role           |
| -------------- | ----------- | -------------------------------- | -------------- |
| john@altaa.ai  | password123 | Altaa Digital                    | OWNER          |
| jane@altaa.ai  | password123 | Altaa Digital / Tech Innovations | ADMIN / OWNER  |
| bob@altaa.ai   | password123 | Altaa Digital / StartupCo        | MEMBER / OWNER |
| alice@altaa.ai | password123 | Tech Innovations                 | ADMIN          |

## 🐛 Troubleshooting

### Container não inicia

```bash
# Ver logs de erro
docker-compose logs backend
docker-compose logs frontend

# Reconstruir do zero
docker-compose down -v
docker-compose up --build -d
```

### Banco de dados não conecta

```bash
# Verificar se postgres está rodando
docker-compose ps postgres

# Ver logs do postgres
docker-compose logs postgres

# Testar conexão
docker-compose exec backend npx prisma db pull
```

### Frontend não compila

```bash
# Ver logs de build
docker-compose logs frontend

# Reconstruir apenas frontend
docker-compose up --build -d frontend

# Limpar cache do Docker
docker builder prune
```

### Porta já em uso

```bash
# Descobrir o que está usando a porta
lsof -i :3000
lsof -i :3001
lsof -i :5432

# Matar o processo ou mudar a porta no docker-compose.yml
# Exemplo: "3002:3000" para mapear porta 3002 do host
```

## 📝 Variáveis de Ambiente

### Backend (.env)

```env
DATABASE_URL=postgresql://postgres:postgres@postgres:5432/altaa_db?schema=public
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d
PORT=3001
NODE_ENV=production
FRONTEND_URL=http://frontend:3000
```

### Frontend

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NODE_ENV=production
```

## 🚢 Deploy em Produção

### Considerações

1. **Trocar secrets**: Mudar `JWT_SECRET`, `POSTGRES_PASSWORD`
2. **Usar HTTPS**: Configurar reverse proxy (nginx/traefik)
3. **Persistent volumes**: Garantir backup do `postgres_data`
4. **Health checks**: Configurar no orquestrador (K8s, Docker Swarm)
5. **Logs**: Integrar com sistema de logging (ELK, Datadog)
6. **Monitoring**: Adicionar Prometheus/Grafana

### Docker Compose para produção

```bash
# Usar arquivo separado
docker-compose -f docker-compose.prod.yml up -d

# Com secrets do Docker
docker-compose --env-file .env.production up -d
```

## 🎯 Otimizações

### Build mais rápido

```bash
# Usar cache do BuildKit
DOCKER_BUILDKIT=1 docker-compose build

# Build em paralelo
docker-compose build --parallel
```

### Imagens menores

- ✅ Multi-stage builds implementados
- ✅ Alpine Linux (node:20-alpine)
- ✅ .dockerignore configurado
- ✅ npm install --omit=dev

### Performance

- ✅ Next.js standalone output
- ✅ Prisma client optimizado
- ✅ Node.js production mode
- ✅ Connection pooling no Prisma

## 📚 Referências

- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Next.js Docker Guide](https://nextjs.org/docs/deployment#docker-image)
- [Prisma in Docker](https://www.prisma.io/docs/guides/deployment/deployment-guides/deploying-to-vercel)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices#docker-best-practices)

---

**Desenvolvido para o desafio Altaa Digital**
