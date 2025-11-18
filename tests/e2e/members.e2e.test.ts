import request from 'supertest';
import app from '../../src/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('E2E: Member Management Flow', () => {
  let ownerCookie: string;
  let adminCookie: string;
  let memberCookie: string;
  let companyId: string;
  let adminMembershipId: string;
  let memberMembershipId: string;
  let inviteToken: string;

  beforeAll(async () => {
    // Limpar dados de teste anteriores destes usuários específicos
    const testEmails = [
      'e2e-member-owner@example.com',
      'e2e-member-admin@example.com',
      'e2e-member-member@example.com',
      'e2e-member-newuser@example.com',
      'e2e-member-toremove@example.com',
      'e2e-member-toremove2@example.com',
      'e2e-member-temp@example.com',
    ];
    
    for (const email of testEmails) {
      const user = await prisma.user.findUnique({ where: { email } });
      if (user) {
        await prisma.membership.deleteMany({ where: { userId: user.id } });
        await prisma.user.delete({ where: { id: user.id } });
      }
    }

    await prisma.company.deleteMany({ where: { name: { contains: 'E2E Member' } } });
    await prisma.invite.deleteMany({ where: { email: { contains: 'e2e-member' } } });

    // Criar OWNER
    await request(app)
      .post('/auth/signup')
      .send({
        email: 'e2e-member-owner@example.com',
        name: 'E2E Owner',
        password: 'password123',
      });

    const ownerLogin = await request(app)
      .post('/auth/login')
      .send({
        email: 'e2e-member-owner@example.com',
        password: 'password123',
      });
    ownerCookie = ownerLogin.headers['set-cookie'][0];

    // Criar empresa
    const companyResponse = await request(app)
      .post('/company')
      .set('Cookie', ownerCookie)
      .send({
        name: 'E2E Member Test Company',
      });
    companyId = companyResponse.body.data.company.id;

    // Criar ADMIN (apenas registro, não membro da company ainda)
    await request(app)
      .post('/auth/signup')
      .send({
        email: 'e2e-member-admin@example.com',
        name: 'E2E Admin',
        password: 'password123',
      });

    const adminLogin = await request(app)
      .post('/auth/login')
      .send({
        email: 'e2e-member-admin@example.com',
        password: 'password123',
      });
    adminCookie = adminLogin.headers['set-cookie'][0];

    // Criar MEMBER (apenas registro, não membro da company ainda)
    await request(app)
      .post('/auth/signup')
      .send({
        email: 'e2e-member-member@example.com',
        name: 'E2E Member',
        password: 'password123',
      });

    const memberLogin = await request(app)
      .post('/auth/login')
      .send({
        email: 'e2e-member-member@example.com',
        password: 'password123',
      });
    memberCookie = memberLogin.headers['set-cookie'][0];
  });

  afterAll(async () => {
    const testEmails = [
      'e2e-member-owner@example.com',
      'e2e-member-admin@example.com',
      'e2e-member-member@example.com',
      'e2e-member-newuser@example.com',
      'e2e-member-toremove@example.com',
      'e2e-member-toremove2@example.com',
      'e2e-member-temp@example.com',
    ];
    
    for (const email of testEmails) {
      const user = await prisma.user.findUnique({ where: { email } });
      if (user) {
        await prisma.membership.deleteMany({ where: { userId: user.id } });
        await prisma.user.delete({ where: { id: user.id } });
      }
    }

    await prisma.invite.deleteMany({ where: { email: { contains: 'e2e-member' } } });
    await prisma.company.deleteMany({ where: { name: { contains: 'E2E Member' } } });
    await prisma.$disconnect();
  });

  describe('POST /company/:id/invite', () => {
    it('should allow OWNER to invite ADMIN', async () => {
      const response = await request(app)
        .post(`/company/${companyId}/invite`)
        .set('Cookie', ownerCookie)
        .send({
          email: 'e2e-member-admin@example.com',
          role: 'ADMIN',
        })
        .expect(201);

      expect(response.body.status).toBe('success');
      expect(response.body.data.invite).toHaveProperty('token');
      expect(response.body.data.invite.email).toBe('e2e-member-admin@example.com');
      expect(response.body.data.invite.role).toBe('ADMIN');

      inviteToken = response.body.data.invite.token;
    });

    it('should allow OWNER to invite MEMBER', async () => {
      const response = await request(app)
        .post(`/company/${companyId}/invite`)
        .set('Cookie', ownerCookie)
        .send({
          email: 'e2e-member-member@example.com',
          role: 'MEMBER',
        })
        .expect(201);

      expect(response.body.status).toBe('success');
      expect(response.body.data.invite.role).toBe('MEMBER');
    });

    it('should fail when MEMBER tries to invite', async () => {
      const response = await request(app)
        .post(`/company/${companyId}/invite`)
        .set('Cookie', memberCookie)
        .send({
          email: 'someone@example.com',
          role: 'MEMBER',
        })
        .expect(403);

      expect(response.body.status).toBe('error');
    });

    it('should fail with duplicate invite', async () => {
      const response = await request(app)
        .post(`/company/${companyId}/invite`)
        .set('Cookie', ownerCookie)
        .send({
          email: 'e2e-member-admin@example.com',
          role: 'ADMIN',
        })
        .expect(409);

      expect(response.body.status).toBe('error');
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .post(`/company/${companyId}/invite`)
        .send({
          email: 'test@example.com',
          role: 'MEMBER',
        })
        .expect(401);

      expect(response.body.status).toBe('error');
    });
  });

  describe('POST /auth/accept-invite', () => {
    it('should accept invite and create membership', async () => {
      const response = await request(app)
        .post('/auth/accept-invite')
        .set('Cookie', adminCookie)
        .send({
          token: inviteToken,
        })
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data.membership).toHaveProperty('id');
      expect(response.body.data.membership.role).toBe('ADMIN');
      expect(response.body.data.membership.companyId).toBe(companyId);

      adminMembershipId = response.body.data.membership.id;
      if (response.headers['set-cookie']) {
        adminCookie = response.headers['set-cookie'][0];
      }
    });

    it('should fail with invalid token', async () => {
      const response = await request(app)
        .post('/auth/accept-invite')
        .set('Cookie', memberCookie)
        .send({
          token: 'invalid-token',
        })
        .expect(400);

      expect(response.body.status).toBe('error');
    });

    it('should create new user if email does not exist', async () => {
      // Criar convite para email novo
      const inviteResponse = await request(app)
        .post(`/company/${companyId}/invite`)
        .set('Cookie', ownerCookie)
        .send({
          email: 'e2e-member-newuser@example.com',
          role: 'MEMBER',
        });

      const newToken = inviteResponse.body.data.invite.token;

      const response = await request(app)
        .post('/auth/accept-invite')
        .send({
          token: newToken,
          name: 'New User',
          password: 'password123',
        })
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data.membership.user.email).toBe('e2e-member-newuser@example.com');
    });
  });

  describe('DELETE /company/:id/member/:membershipId', () => {
    beforeAll(async () => {
      // Aceitar convite do MEMBER para ter membershipId
      const inviteResponse = await request(app)
        .post(`/company/${companyId}/invite`)
        .set('Cookie', ownerCookie)
        .send({
          email: 'e2e-member-toremove@example.com',
          role: 'MEMBER',
        });

      const token = inviteResponse.body.data.invite.token;

      const acceptResponse = await request(app)
        .post('/auth/accept-invite')
        .send({
          token,
          name: 'To Remove',
          password: 'password123',
        });

      memberMembershipId = acceptResponse.body.data.membership.id;
    });

    it('should allow OWNER to remove MEMBER', async () => {
      const response = await request(app)
        .delete(`/company/${companyId}/member/${memberMembershipId}`)
        .set('Cookie', ownerCookie)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data.message).toContain('removed');
    });

    it('should allow ADMIN to remove MEMBER', async () => {
      // Criar outro membro para remover
      const inviteResponse = await request(app)
        .post(`/company/${companyId}/invite`)
        .set('Cookie', ownerCookie)
        .send({
          email: 'e2e-member-toremove2@example.com',
          role: 'MEMBER',
        });

      const acceptResponse = await request(app)
        .post('/auth/accept-invite')
        .send({
          token: inviteResponse.body.data.invite.token,
          name: 'To Remove 2',
          password: 'password123',
        });

      const membershipId = acceptResponse.body.data.membership.id;

      const response = await request(app)
        .delete(`/company/${companyId}/member/${membershipId}`)
        .set('Cookie', adminCookie)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data.message).toContain('removed');
    });

    it('should prevent ADMIN from removing OWNER', async () => {
      // Encontrar membership do OWNER
      const companyDetails = await request(app)
        .get(`/company/${companyId}`)
        .set('Cookie', adminCookie);

      const ownerMembership = companyDetails.body.data.company.memberships.find(
        (m: any) => m.role === 'OWNER'
      );

      const response = await request(app)
        .delete(`/company/${companyId}/member/${ownerMembership.id}`)
        .set('Cookie', adminCookie)
        .expect(403);

      expect(response.body.status).toBe('error');
      expect(response.body.message).toContain('cannot remove');
    });

    it('should fail when MEMBER tries to remove', async () => {
      // Criar um member temporário
      await request(app)
        .post(`/company/${companyId}/invite`)
        .set('Cookie', ownerCookie)
        .send({
          email: 'e2e-member-temp@example.com',
          role: 'MEMBER',
        });

      const memberLogin = await request(app)
        .post('/auth/login')
        .send({
          email: 'e2e-member-member@example.com',
          password: 'password123',
        });

      const response = await request(app)
        .delete(`/company/${companyId}/member/${adminMembershipId}`)
        .set('Cookie', memberLogin.headers['set-cookie'][0])
        .expect(403);

      expect(response.body.status).toBe('error');
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .delete(`/company/${companyId}/member/${adminMembershipId}`)
        .expect(401);

      expect(response.body.status).toBe('error');
    });
  });
});
