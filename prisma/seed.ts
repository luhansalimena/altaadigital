import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  await prisma.invite.deleteMany();
  await prisma.membership.deleteMany();
  await prisma.user.deleteMany();
  await prisma.company.deleteMany();

  const hashedPassword = await bcrypt.hash("password123", 10);

  const user1 = await prisma.user.create({
    data: {
      email: "john@altaa.ai",
      name: "John Doe",
      password: hashedPassword,
    },
  });

  const user2 = await prisma.user.create({
    data: {
      email: "jane@altaa.ai",
      name: "Jane Smith",
      password: hashedPassword,
    },
  });

  const user3 = await prisma.user.create({
    data: {
      email: "bob@altaa.ai",
      name: "Bob Johnson",
      password: hashedPassword,
    },
  });

  const user4 = await prisma.user.create({
    data: {
      email: "alice@altaa.ai",
      name: "Alice Williams",
      password: hashedPassword,
    },
  });

  const company1 = await prisma.company.create({
    data: {
      name: "Altaa Digital",
      logo: "https://via.placeholder.com/150/0000FF/FFFFFF?text=Altaa",
    },
  });

  const company2 = await prisma.company.create({
    data: {
      name: "Tech Innovations",
      logo: "https://via.placeholder.com/150/FF0000/FFFFFF?text=Tech",
    },
  });

  const company3 = await prisma.company.create({
    data: {
      name: "StartupCo",
      logo: "https://via.placeholder.com/150/00FF00/FFFFFF?text=Startup",
    },
  });

  await prisma.membership.create({
    data: {
      userId: user1.id,
      companyId: company1.id,
      role: Role.OWNER,
    },
  });

  await prisma.membership.create({
    data: {
      userId: user2.id,
      companyId: company1.id,
      role: Role.ADMIN,
    },
  });

  await prisma.membership.create({
    data: {
      userId: user3.id,
      companyId: company1.id,
      role: Role.MEMBER,
    },
  });

  await prisma.membership.create({
    data: {
      userId: user2.id,
      companyId: company2.id,
      role: Role.OWNER,
    },
  });

  await prisma.membership.create({
    data: {
      userId: user4.id,
      companyId: company2.id,
      role: Role.ADMIN,
    },
  });

  await prisma.membership.create({
    data: {
      userId: user3.id,
      companyId: company3.id,
      role: Role.OWNER,
    },
  });

  await prisma.user.update({
    where: { id: user1.id },
    data: { activeCompanyId: company1.id },
  });

  await prisma.user.update({
    where: { id: user2.id },
    data: { activeCompanyId: company1.id },
  });

  await prisma.user.update({
    where: { id: user3.id },
    data: { activeCompanyId: company1.id },
  });

  await prisma.user.update({
    where: { id: user4.id },
    data: { activeCompanyId: company2.id },
  });

  await prisma.invite.create({
    data: {
      email: "newuser@altaa.ai",
      token: "sample-invite-token-1",
      companyId: company1.id,
      role: Role.MEMBER,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.invite.create({
    data: {
      email: "developer@altaa.ai",
      token: "sample-invite-token-2",
      companyId: company2.id,
      role: Role.ADMIN,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  console.log("✅ Seed completed successfully!");
  console.log("\n📊 Created:");
  console.log("  - 4 users (password: password123)");
  console.log("  - 3 companies");
  console.log("  - 6 memberships");
  console.log("  - 2 pending invites");
  console.log("\n👤 Test accounts:");
  console.log("  - john@altaa.ai (OWNER of Altaa Digital)");
  console.log(
    "  - jane@altaa.ai (ADMIN of Altaa Digital, OWNER of Tech Innovations)",
  );
  console.log("  - bob@altaa.ai (MEMBER of Altaa Digital, OWNER of StartupCo)");
  console.log("  - alice@altaa.ai (ADMIN of Tech Innovations)");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
