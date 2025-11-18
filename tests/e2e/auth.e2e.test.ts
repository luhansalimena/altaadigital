import request from 'supertest';
import app from '../../src/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('E2E: Authentication Flow', () => {
  let authCookie: string;

  beforeAll(async () => {
    // Limpar dados de teste anteriores deste usuário específico
    const testEmails = [
      'e2e-test@example.com',
      'e2e-test2@example.com',
      'e2e-test-user@example.com',
    ];
    
    for (const email of testEmails) {
      const user = await prisma.user.findUnique({ where: { email } });
      if (user) {
        await prisma.membership.deleteMany({ where: { userId: user.id } });
        await prisma.user.delete({ where: { id: user.id } });
      }
    }

    await prisma.company.deleteMany({ where: { name: { contains: 'E2E Test' } } });
    await prisma.invite.deleteMany({ where: { email: { contains: 'e2e-test' } } });
  });

  afterAll(async () => {
    // Limpar dados de teste
    const testEmails = [
      'e2e-test@example.com',
      'e2e-test2@example.com',
      'e2e-test-user@example.com',
    ];
    
    for (const email of testEmails) {
      const user = await prisma.user.findUnique({ where: { email } });
      if (user) {
        await prisma.membership.deleteMany({ where: { userId: user.id } });
        await prisma.user.delete({ where: { id: user.id } });
      }
    }

    await prisma.invite.deleteMany({ where: { email: { contains: 'e2e-test' } } });
    await prisma.company.deleteMany({ where: { name: { contains: 'E2E Test' } } });
    await prisma.$disconnect();
  });

  describe('POST /auth/signup', () => {
    it('should create a new user account', async () => {
      const response = await request(app)
        .post('/auth/signup')
        .send({
          email: 'e2e-test-user@example.com',
          name: 'E2E Test User',
          password: 'password123',
        })
        .expect(201);

      expect(response.body.status).toBe('success');
      expect(response.body.data.user).toHaveProperty('id');
      expect(response.body.data.user.email).toBe('e2e-test-user@example.com');
      expect(response.body.data.user.name).toBe('E2E Test User');
      expect(response.body.data.user).not.toHaveProperty('password');
    });

    it('should fail with duplicate email', async () => {
      const response = await request(app)
        .post('/auth/signup')
        .send({
          email: 'e2e-test-user@example.com',
          name: 'Duplicate User',
          password: 'password123',
        })
        .expect(409);

      expect(response.body.status).toBe('error');
      expect(response.body.message).toContain('already exists');
    });

    it('should fail with invalid email', async () => {
      const response = await request(app)
        .post('/auth/signup')
        .send({
          email: 'invalid-email',
          name: 'Test User',
          password: 'password123',
        })
        .expect(400);

      expect(response.body.status).toBe('error');
    });

    it('should fail with short password', async () => {
      const response = await request(app)
        .post('/auth/signup')
        .send({
          email: 'test2@example.com',
          name: 'Test User',
          password: '12345',
        })
        .expect(400);

      expect(response.body.status).toBe('error');
    });
  });

  describe('POST /auth/login', () => {
    it('should login with valid credentials', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({
          email: 'e2e-test-user@example.com',
          password: 'password123',
        })
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data.user).toHaveProperty('id');
      expect(response.body.data.user.email).toBe('e2e-test-user@example.com');
      
      // Salvar cookie para próximos testes
      authCookie = response.headers['set-cookie'][0];
      expect(authCookie).toBeDefined();
      expect(authCookie).toContain('token=');
    });

    it('should fail with invalid password', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({
          email: 'e2e-test-user@example.com',
          password: 'wrongpassword',
        })
        .expect(401);

      expect(response.body.status).toBe('error');
      expect(response.body.message).toContain('Invalid');
    });

    it('should fail with non-existent email', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'password123',
        })
        .expect(401);

      expect(response.body.status).toBe('error');
    });
  });

  describe('GET /auth/me', () => {
    it('should return current user info when authenticated', async () => {
      const response = await request(app)
        .get('/auth/me')
        .set('Cookie', authCookie)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data.user.email).toBe('e2e-test-user@example.com');
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .get('/auth/me')
        .expect(401);

      expect(response.body.status).toBe('error');
    });
  });

  describe('POST /auth/logout', () => {
    it('should logout successfully', async () => {
      const response = await request(app)
        .post('/auth/logout')
        .set('Cookie', authCookie)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.message).toContain('Logged out');
    });
  });
});
