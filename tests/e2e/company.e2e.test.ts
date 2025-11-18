import request from 'supertest';
import app from '../../src/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('E2E: Company Management Flow', () => {
  let authCookie: string;
  let companyId: string;

  beforeAll(async () => {
    // Limpar dados de teste anteriores deste usuário específico
    const testUser = await prisma.user.findUnique({
      where: { email: 'e2e-company-test@example.com' },
    });

    if (testUser) {
      await prisma.membership.deleteMany({ where: { userId: testUser.id } });
      await prisma.user.delete({ where: { id: testUser.id } });
    }

    await prisma.company.deleteMany({ where: { name: { contains: 'E2E Company' } } });
    await prisma.invite.deleteMany({ where: { email: { contains: 'e2e-company' } } });

    // Criar usuário de teste
    await request(app)
      .post('/auth/signup')
      .send({
        email: 'e2e-company-test@example.com',
        name: 'E2E Company Test User',
        password: 'password123',
      });

    // Fazer login
    const loginResponse = await request(app)
      .post('/auth/login')
      .send({
        email: 'e2e-company-test@example.com',
        password: 'password123',
      });

    authCookie = loginResponse.headers['set-cookie'][0];
  });

  afterAll(async () => {
    // Limpar dados de teste
    await prisma.invite.deleteMany({ where: { email: { contains: 'e2e-company' } } });
    await prisma.membership.deleteMany({});
    await prisma.user.deleteMany({ where: { email: { contains: 'e2e-company' } } });
    await prisma.company.deleteMany({ where: { name: { contains: 'E2E Company' } } });
    await prisma.$disconnect();
  });

  describe('POST /company', () => {
    it('should create a new company', async () => {
      const response = await request(app)
        .post('/company')
        .set('Cookie', authCookie)
        .send({
          name: 'E2E Company Test 1',
          logo: 'https://example.com/logo.png',
        })
        .expect(201);

      expect(response.body.status).toBe('success');
      expect(response.body.data.company).toHaveProperty('id');
      expect(response.body.data.company.name).toBe('E2E Company Test 1');
      expect(response.body.data.membership.role).toBe('OWNER');

      companyId = response.body.data.company.id;
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .post('/company')
        .send({
          name: 'Test Company',
        })
        .expect(401);

      expect(response.body.status).toBe('error');
    });

    it('should fail with invalid data', async () => {
      const response = await request(app)
        .post('/company')
        .set('Cookie', authCookie)
        .send({
          // name is missing
          logo: 'https://example.com/logo.png',
        })
        .expect(400);

      expect(response.body.status).toBe('error');
    });
  });

  describe('GET /companies', () => {
    beforeAll(async () => {
      // Criar segunda empresa
      await request(app)
        .post('/company')
        .set('Cookie', authCookie)
        .send({
          name: 'E2E Company Test 2',
        });
    });

    it('should list user companies', async () => {
      const response = await request(app)
        .get('/companies')
        .set('Cookie', authCookie)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data.companies).toBeInstanceOf(Array);
      expect(response.body.data.companies.length).toBeGreaterThanOrEqual(2);
      expect(response.body.data.pagination).toHaveProperty('total');
      expect(response.body.data.pagination).toHaveProperty('page');
      expect(response.body.data.pagination).toHaveProperty('perPage');
    });

    it('should support pagination', async () => {
      const response = await request(app)
        .get('/companies?page=1&perPage=1')
        .set('Cookie', authCookie)
        .expect(200);

      expect(response.body.data.companies.length).toBe(1);
      expect(response.body.data.pagination.perPage).toBe(1);
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .get('/companies')
        .expect(401);

      expect(response.body.status).toBe('error');
    });
  });

  describe('POST /company/:id/select', () => {
    it('should select active company', async () => {
      const response = await request(app)
        .post(`/company/${companyId}/select`)
        .set('Cookie', authCookie)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data.user.activeCompanyId).toBe(companyId);
    });

    it('should fail with invalid company id', async () => {
      const response = await request(app)
        .post('/company/invalid-id/select')
        .set('Cookie', authCookie)
        .expect(404);

      expect(response.body.status).toBe('error');
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .post(`/company/${companyId}/select`)
        .expect(401);

      expect(response.body.status).toBe('error');
    });
  });

  describe('GET /company/:id', () => {
    it('should get company details', async () => {
      const response = await request(app)
        .get(`/company/${companyId}`)
        .set('Cookie', authCookie)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data.company.id).toBe(companyId);
      expect(response.body.data.company.name).toBe('E2E Company Test 1');
      expect(response.body.data.company.memberships).toBeInstanceOf(Array);
      expect(response.body.data.company.memberships.length).toBeGreaterThan(0);
    });

    it('should fail with non-member user', async () => {
      // Criar outro usuário
      await request(app)
        .post('/auth/signup')
        .send({
          email: 'e2e-company-other@example.com',
          name: 'Other User',
          password: 'password123',
        });

      const loginResponse = await request(app)
        .post('/auth/login')
        .send({
          email: 'e2e-company-other@example.com',
          password: 'password123',
        });

      const otherCookie = loginResponse.headers['set-cookie'][0];

      const response = await request(app)
        .get(`/company/${companyId}`)
        .set('Cookie', otherCookie)
        .expect(403);

      expect(response.body.status).toBe('error');
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .get(`/company/${companyId}`)
        .expect(401);

      expect(response.body.status).toBe('error');
    });
  });
});
