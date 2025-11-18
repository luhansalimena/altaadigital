# 📚 Documentação API - Swagger

## 🎯 Acessando a Documentação

A documentação completa da API está disponível através do Swagger UI:

**URL**: http://localhost:3001/api-docs

## 🚀 Como Usar o Swagger

### 1. Abrir a Documentação

Acesse http://localhost:3001/api-docs no seu navegador. Você verá a interface interativa do Swagger com todos os endpoints documentados.

### 2. Explorar os Endpoints

Os endpoints estão organizados por tags:

- **Auth**: Autenticação e gerenciamento de usuários
- **Companies**: Gerenciamento de empresas
- **Members**: Gerenciamento de membros e convites
- **Health**: Verificação de saúde da API

### 3. Testar Endpoints

#### Passo 1: Fazer Login

1. Localize o endpoint `POST /auth/login`
2. Clique em "Try it out"
3. Preencha o JSON de exemplo:
   ```json
   {
     "email": "john@altaa.ai",
     "password": "password123"
   }
   ```
4. Clique em "Execute"
5. O cookie de autenticação será automaticamente configurado

#### Passo 2: Testar Endpoints Autenticados

Após fazer login, você pode testar qualquer endpoint que requer autenticação:

1. Localize um endpoint com 🔒 (indica autenticação necessária)
2. Clique em "Try it out"
3. Preencha os parâmetros necessários
4. Clique em "Execute"

### 4. Visualizar Respostas

Para cada requisição, o Swagger mostra:

- Código de status HTTP
- Headers da resposta
- Body da resposta em JSON
- Tempo de execução

## 📋 Exemplos de Uso

### Criar Nova Empresa

```
POST /company
Authorization: Cookie (automático após login)

{
  "name": "Minha Nova Empresa",
  "logo": "https://example.com/logo.png"
}
```

### Listar Empresas

```
GET /companies?page=1&perPage=10
Authorization: Cookie (automático após login)
```

### Convidar Membro

```
POST /company/{id}/invite
Authorization: Cookie (automático após login)

{
  "email": "novo@example.com",
  "role": "MEMBER"
}
```

### Ver Detalhes da Empresa

```
GET /company/{id}
Authorization: Cookie (automático após login)
```

## 🔐 Autenticação

A API usa **JWT em cookies httpOnly**. Isso significa:

1. ✅ Após fazer login via Swagger, o cookie é automaticamente configurado
2. ✅ Todas as requisições subsequentes incluem o cookie automaticamente
3. ✅ Você não precisa copiar/colar tokens manualmente
4. ⚠️ O cookie expira após um período (configurável no backend)

## 📊 Schemas (Modelos de Dados)

O Swagger documenta todos os schemas utilizados:

### User

```json
{
  "id": "string",
  "email": "string",
  "name": "string",
  "activeCompanyId": "string | null",
  "createdAt": "date-time",
  "updatedAt": "date-time"
}
```

### Company

```json
{
  "id": "string",
  "name": "string",
  "logo": "string | null",
  "createdAt": "date-time",
  "updatedAt": "date-time"
}
```

### Membership

```json
{
  "id": "string",
  "role": "OWNER | ADMIN | MEMBER",
  "userId": "string",
  "companyId": "string",
  "user": { User },
  "createdAt": "date-time"
}
```

### Invite

```json
{
  "id": "string",
  "email": "string",
  "token": "string",
  "role": "OWNER | ADMIN | MEMBER",
  "expiresAt": "date-time",
  "acceptedAt": "date-time | null",
  "companyId": "string",
  "createdAt": "date-time"
}
```

## 🎨 Recursos do Swagger

### Filtrar por Tag

Clique nas tags (Auth, Companies, Members) para expandir/colapsar grupos de endpoints.

### Baixar Especificação OpenAPI

Acesse http://localhost:3001/api-docs.json para obter a especificação completa em JSON.

### Códigos de Status HTTP

- **200 OK**: Requisição bem-sucedida
- **201 Created**: Recurso criado com sucesso
- **400 Bad Request**: Dados inválidos
- **401 Unauthorized**: Não autenticado
- **403 Forbidden**: Sem permissão
- **404 Not Found**: Recurso não encontrado
- **409 Conflict**: Conflito (ex: email já existe)
- **500 Internal Server Error**: Erro no servidor

## 🔧 Dicas Avançadas

### 1. Testar em Produção

Para testar em ambiente de produção, altere o servidor no dropdown do Swagger de:

- `http://localhost:3001` (desenvolvimento)
- Para: `https://api.altaa.ai` (produção)

### 2. Exportar Coleção

Você pode usar a especificação OpenAPI para gerar coleções do Postman/Insomnia:

```bash
curl http://localhost:3001/api-docs.json > swagger.json
```

### 3. Gerar Clientes

Use ferramentas como `openapi-generator` para gerar clients em várias linguagens:

```bash
# Instalar
npm install -g @openapitools/openapi-generator-cli

# Gerar client TypeScript
openapi-generator-cli generate \
  -i http://localhost:3001/api-docs.json \
  -g typescript-axios \
  -o ./generated-client
```

## 📱 Testando com cURL

Alternativamente, você pode testar via linha de comando:

```bash
# Login
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@altaa.ai","password":"password123"}' \
  -c cookies.txt

# Listar empresas (usando cookie)
curl http://localhost:3001/companies \
  -b cookies.txt

# Criar empresa
curl -X POST http://localhost:3001/company \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"name":"Nova Empresa"}'
```

## 🐛 Troubleshooting

### Erro 401 - Unauthorized

- Faça login novamente via `POST /auth/login`
- Verifique se os cookies estão habilitados no navegador

### Erro 403 - Forbidden

- Verifique se o usuário tem permissões necessárias (OWNER/ADMIN)
- Confirme se está usando a empresa correta (activeCompanyId)

### Erro 400 - Bad Request

- Revise o schema do request body
- Verifique se todos os campos obrigatórios foram preenchidos
- Confira os tipos de dados (string, number, etc)

## 📚 Documentação Adicional

- **README.md**: Visão geral do projeto
- **API_EXAMPLES.md**: Exemplos detalhados de uso da API
- **QUICKSTART.md**: Guia de início rápido
- **APLICACAO_PRONTA.md**: Guia de funcionalidades

---

**Desenvolvido para o desafio Altaa Digital Full Stack**

Para dúvidas ou sugestões, consulte a documentação completa do projeto.
