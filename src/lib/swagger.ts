import swaggerJsdoc from "swagger-jsdoc";

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Altaa Multi-Tenant Platform API",
      version: "1.0.0",
      description: `
API completa para plataforma multi-tenant com gerenciamento de empresas, usuários e permissões RBAC.

## Autenticação

Esta API usa **JWT (JSON Web Token)** armazenado em **cookies httpOnly** para autenticação.

Após fazer login via \`POST /auth/login\`, um cookie será automaticamente configurado no navegador.
Todas as requisições subsequentes devem incluir este cookie.

## Permissões (RBAC)

A API implementa controle de acesso baseado em funções:

- **OWNER**: Proprietário da empresa, acesso total
- **ADMIN**: Administrador, pode gerenciar membros (exceto remover OWNER)
- **MEMBER**: Membro comum, acesso somente leitura

## Multi-Tenancy

Os dados são isolados por empresa (\`companyId\`). Cada usuário pode pertencer a múltiplas empresas
com diferentes funções em cada uma. A empresa ativa é controlada pelo campo \`activeCompanyId\`.
      `,
      contact: {
        name: "Altaa Digital",
        url: "https://altaa.ai",
        email: "contato@altaa.ai",
      },
      license: {
        name: "MIT",
        url: "https://opensource.org/licenses/MIT",
      },
    },
    servers: [
      {
        url: "http://localhost:3001",
        description: "Servidor de Desenvolvimento",
      },
      {
        url: "https://api.altaa.ai",
        description: "Servidor de Produção",
      },
    ],
    components: {
      securitySchemes: {
        cookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "token",
          description: "JWT token armazenado em cookie httpOnly",
        },
      },
      schemas: {
        User: {
          type: "object",
          properties: {
            id: {
              type: "string",
              example: "cmi2yt7nx0000rvd348zgzh5j",
            },
            email: {
              type: "string",
              format: "email",
              example: "john@altaa.ai",
            },
            name: {
              type: "string",
              example: "John Doe",
            },
            activeCompanyId: {
              type: "string",
              nullable: true,
              example: "cmi2ytrzv0004v2easbxfkrpl",
            },
            createdAt: {
              type: "string",
              format: "date-time",
            },
            updatedAt: {
              type: "string",
              format: "date-time",
            },
          },
        },
        Company: {
          type: "object",
          properties: {
            id: {
              type: "string",
              example: "cmi2ytrzv0004v2easbxfkrpl",
            },
            name: {
              type: "string",
              example: "Altaa Digital",
            },
            logo: {
              type: "string",
              nullable: true,
              example: "https://example.com/logo.png",
            },
            createdAt: {
              type: "string",
              format: "date-time",
            },
            updatedAt: {
              type: "string",
              format: "date-time",
            },
          },
        },
        Membership: {
          type: "object",
          properties: {
            id: {
              type: "string",
              example: "cmi2yts010006v2ea1234abcd",
            },
            role: {
              type: "string",
              enum: ["OWNER", "ADMIN", "MEMBER"],
              example: "ADMIN",
            },
            userId: {
              type: "string",
            },
            companyId: {
              type: "string",
            },
            user: {
              $ref: "#/components/schemas/User",
            },
            createdAt: {
              type: "string",
              format: "date-time",
            },
          },
        },
        Invite: {
          type: "object",
          properties: {
            id: {
              type: "string",
            },
            email: {
              type: "string",
              format: "email",
            },
            token: {
              type: "string",
            },
            role: {
              type: "string",
              enum: ["OWNER", "ADMIN", "MEMBER"],
            },
            expiresAt: {
              type: "string",
              format: "date-time",
            },
            acceptedAt: {
              type: "string",
              format: "date-time",
              nullable: true,
            },
            companyId: {
              type: "string",
            },
            createdAt: {
              type: "string",
              format: "date-time",
            },
          },
        },
        Error: {
          type: "object",
          properties: {
            status: {
              type: "string",
              example: "error",
            },
            message: {
              type: "string",
              example: "Descrição do erro",
            },
            errors: {
              type: "array",
              items: {
                type: "object",
              },
              description: "Detalhes adicionais de validação (opcional)",
            },
          },
        },
        Success: {
          type: "object",
          properties: {
            status: {
              type: "string",
              example: "success",
            },
            data: {
              type: "object",
              description: "Dados da resposta",
            },
            message: {
              type: "string",
              description: "Mensagem de sucesso (opcional)",
            },
          },
        },
      },
    },
    tags: [
      {
        name: "Auth",
        description: "Endpoints de autenticação e gerenciamento de usuários",
      },
      {
        name: "Companies",
        description: "Gerenciamento de empresas e multi-tenancy",
      },
      {
        name: "Members",
        description: "Gerenciamento de membros e convites",
      },
      {
        name: "Health",
        description: "Verificação de saúde da API",
      },
    ],
  },
  apis: [
    process.env.NODE_ENV === "development"
      ? "./src/routes/*.ts"
      : "./dist/routes/*.js",
    process.env.NODE_ENV === "development"
      ? "./src/controllers/*.ts"
      : "./dist/controllers/*.js",
    process.env.NODE_ENV === "development"
      ? "./src/server.ts"
      : "./dist/server.js",
  ],
};

export const swaggerSpec = swaggerJsdoc(options);
