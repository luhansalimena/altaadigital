# Altaa Multi-Tenant Frontend

Frontend da plataforma multi-tenant Altaa, construído com Next.js 14, TypeScript e Tailwind CSS.

## 🚀 Executar Localmente

```bash
# Instalar dependências
npm install

# Copiar variáveis de ambiente
cp .env.local.example .env.local

# Iniciar servidor de desenvolvimento
npm run dev
```

Aplicação disponível em: http://localhost:3000

## 📦 Build para Produção

```bash
npm run build
npm start
```

## 🧪 Estrutura

- `/app` - Páginas e layouts (App Router)
- `/contexts` - React Contexts (gerenciamento de estado)
- `/lib` - Utilitários e cliente API
- `/styles` - Estilos globais (Tailwind)

## 🔐 Autenticação

A autenticação é gerenciada via cookies httpOnly configurados pelo backend. O AuthContext mantém o estado do usuário autenticado.

## 📱 Páginas

- `/` - Redirect automático
- `/login` - Login
- `/signup` - Cadastro
- `/dashboard` - Lista de empresas
- `/company/[id]` - Detalhes e membros da empresa
