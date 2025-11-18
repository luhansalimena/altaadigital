// Setup para testes E2E
process.env.NODE_ENV = 'test';
// Usar o banco de dados do Docker
process.env.DATABASE_URL = 'postgresql://postgres:postgres@localhost:5432/altaa_db?schema=public';
process.env.JWT_SECRET = 'test-secret-key-for-e2e-tests';
process.env.PORT = '3001';
process.env.FRONTEND_URL = 'http://localhost:3000';

// Aumentar timeout global
jest.setTimeout(30000);
