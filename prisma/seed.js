const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Hash de senha padrão
  const password = await bcrypt.hash('password123', 10);

  // Criar usuários
  const john = await prisma.user.upsert({
    where: { email: 'john@altaa.ai' },
    update: {},
    create: {
      email: 'john@altaa.ai',
      name: 'John Doe',
      password,
    },
  });

  const jane = await prisma.user.upsert({
    where: { email: 'jane@altaa.ai' },
    update: {},
    create: {
      email: 'jane@altaa.ai',
      name: 'Jane Smith',
      password,
    },
  });

  const bob = await prisma.user.upsert({
    where: { email: 'bob@altaa.ai' },
    update: {},
    create: {
      email: 'bob@altaa.ai',
      name: 'Bob Johnson',
      password,
    },
  });

  const alice = await prisma.user.upsert({
    where: { email: 'alice@altaa.ai' },
    update: {},
    create: {
      email: 'alice@altaa.ai',
      name: 'Alice Williams',
      password,
    },
  });

  console.log('✅ Users created');

  // Criar empresas
  let altaa = await prisma.company.findFirst({
    where: { name: 'Altaa Digital' }
  });
  if (!altaa) {
    altaa = await prisma.company.create({
      data: {
        name: 'Altaa Digital',
      },
    });
  }

  let techCorp = await prisma.company.findFirst({
    where: { name: 'Tech Corp' }
  });
  if (!techCorp) {
    techCorp = await prisma.company.create({
      data: {
        name: 'Tech Corp',
      },
    });
  }

  let startupInc = await prisma.company.findFirst({
    where: { name: 'Startup Inc' }
  });
  if (!startupInc) {
    startupInc = await prisma.company.create({
      data: {
        name: 'Startup Inc',
      },
    });
  }

  console.log('✅ Companies created');

  // Criar memberships
  await prisma.membership.upsert({
    where: {
      userId_companyId: {
        userId: john.id,
        companyId: altaa.id,
      },
    },
    update: {},
    create: {
      userId: john.id,
      companyId: altaa.id,
      role: 'OWNER',
    },
  });

  await prisma.membership.upsert({
    where: {
      userId_companyId: {
        userId: jane.id,
        companyId: altaa.id,
      },
    },
    update: {},
    create: {
      userId: jane.id,
      companyId: altaa.id,
      role: 'ADMIN',
    },
  });

  await prisma.membership.upsert({
    where: {
      userId_companyId: {
        userId: jane.id,
        companyId: techCorp.id,
      },
    },
    update: {},
    create: {
      userId: jane.id,
      companyId: techCorp.id,
      role: 'OWNER',
    },
  });

  await prisma.membership.upsert({
    where: {
      userId_companyId: {
        userId: bob.id,
        companyId: altaa.id,
      },
    },
    update: {},
    create: {
      userId: bob.id,
      companyId: altaa.id,
      role: 'MEMBER',
    },
  });

  await prisma.membership.upsert({
    where: {
      userId_companyId: {
        userId: bob.id,
        companyId: startupInc.id,
      },
    },
    update: {},
    create: {
      userId: bob.id,
      companyId: startupInc.id,
      role: 'OWNER',
    },
  });

  await prisma.membership.upsert({
    where: {
      userId_companyId: {
        userId: alice.id,
        companyId: techCorp.id,
      },
    },
    update: {},
    create: {
      userId: alice.id,
      companyId: techCorp.id,
      role: 'ADMIN',
    },
  });

  console.log('✅ Memberships created');

  // Criar convites
  await prisma.invite.upsert({
    where: { token: 'invite-token-test-1' },
    update: {},
    create: {
      token: 'invite-token-test-1',
      email: 'newuser1@example.com',
      role: 'MEMBER',
      companyId: altaa.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 dias
    },
  });

  await prisma.invite.upsert({
    where: { token: 'invite-token-test-2' },
    update: {},
    create: {
      token: 'invite-token-test-2',
      email: 'newuser2@example.com',
      role: 'ADMIN',
      companyId: techCorp.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 dias
    },
  });

  console.log('✅ Invites created');

  // Atualizar empresa ativa para alguns usuários
  await prisma.user.update({
    where: { id: john.id },
    data: { activeCompanyId: altaa.id },
  });

  await prisma.user.update({
    where: { id: jane.id },
    data: { activeCompanyId: altaa.id },
  });

  await prisma.user.update({
    where: { id: bob.id },
    data: { activeCompanyId: startupInc.id },
  });

  console.log('✅ Active companies set');
  console.log('🎉 Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
