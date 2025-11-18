#!/bin/bash

set -e  # Exit on error

echo "🚀 Starting Altaa Multi-Tenant Platform Setup..."
echo ""

# Verificar se Docker está instalado
if ! command -v docker &> /dev/null; then
    echo "❌ Docker não está instalado. Por favor, instale o Docker primeiro."
    echo "   macOS: https://docs.docker.com/desktop/install/mac-install/"
    echo "   Linux: https://docs.docker.com/engine/install/"
    exit 1
fi

# Verificar se Docker Compose está instalado
if ! docker compose version &> /dev/null; then
    echo "❌ Docker Compose não está instalado ou Docker não está em execução."
    echo "   Certifique-se de que o Docker Desktop está rodando (macOS/Windows)"
    exit 1
fi

echo "✅ Docker encontrado: $(docker --version)"
echo "✅ Docker Compose encontrado: $(docker compose version)"
echo ""

# Verificar se Docker está rodando
if ! docker ps &> /dev/null; then
    echo "❌ Docker não está rodando. Por favor, inicie o Docker Desktop."
    exit 1
fi

echo "✅ Docker está rodando"
echo ""

# Parar containers anteriores se existirem
echo "🧹 Limpando containers anteriores..."
docker compose down -v 2>/dev/null || true

echo ""
echo "🐳 Construindo e iniciando todos os serviços com Docker..."
echo "   Isso pode levar alguns minutos na primeira vez..."
echo ""

# Build e start dos serviços
docker compose up -d --build

echo ""
echo "⏳ Aguardando serviços iniciarem..."
echo "   - PostgreSQL inicializando..."

# Aguardar PostgreSQL ficar saudável
timeout=60
counter=0
until docker compose exec -T postgres pg_isready -U postgres &> /dev/null; do
    counter=$((counter + 1))
    if [ $counter -gt $timeout ]; then
        echo "❌ Timeout aguardando PostgreSQL"
        docker compose logs postgres
        exit 1
    fi
    sleep 1
done

echo "   ✅ PostgreSQL pronto!"
echo ""

# Aguardar backend processar migrations e seed
echo "⏳ Aguardando backend processar migrations e seed..."
echo "   (Isso acontece automaticamente no container)"
sleep 10

# Verificar se os serviços estão rodando
echo ""
echo "🔍 Verificando status dos serviços..."
docker compose ps

echo ""
echo "════════════════════════════════════════════════════════════════"
echo "✅ Setup completo! Todos os serviços estão rodando via Docker."
echo "════════════════════════════════════════════════════════════════"
echo ""
echo "📍 URLs:"
echo "   🌐 Frontend:         http://localhost:3000"
echo "   🔌 Backend API:      http://localhost:3001"
echo "   📚 API Docs:         http://localhost:3001/api-docs"
echo "   🗄️  PostgreSQL:       localhost:5432"
echo ""
echo "👤 Contas de teste (senha: password123):"
echo "   📧 john@altaa.ai  - OWNER da Altaa Digital"
echo "   📧 jane@altaa.ai  - ADMIN da Altaa Digital, OWNER da Tech Innovations"
echo "   📧 bob@altaa.ai   - MEMBER da Altaa Digital, OWNER da StartupCo"
echo "   📧 alice@altaa.ai - ADMIN da Tech Innovations"
echo ""
echo "📝 Comandos úteis:"
echo "   Ver logs (todos):         docker compose logs -f"
echo "   Ver logs (backend):       docker compose logs -f backend"
echo "   Ver logs (frontend):      docker compose logs -f frontend"
echo "   Parar serviços:           docker compose down"
echo "   Reiniciar serviços:       docker compose restart"
echo "   Rebuild e reiniciar:      docker compose up -d --build"
echo "   Executar comando no backend:  docker compose exec backend <comando>"
echo "   Prisma Studio:            docker compose exec backend npx prisma studio"
echo "   Executar testes:          docker compose exec backend npm test"
echo ""
echo "💡 Dica: Use 'docker compose logs -f' para ver os logs em tempo real"
echo ""
echo "════════════════════════════════════════════════════════════════"
echo ""
