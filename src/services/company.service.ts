import { prisma } from "../lib/prisma";
import { generateInviteToken } from "../lib/jwt";
import {
  BadRequestError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
} from "../lib/errors";
import { Role } from "@prisma/client";

export class CompanyService {
  async createCompany(userId: string, name: string, logo?: string) {
    const result = await prisma.$transaction(async (tx) => {
      const company = await tx.company.create({
        data: {
          name,
          logo,
        },
      });

      const membership = await tx.membership.create({
        data: {
          userId,
          companyId: company.id,
          role: Role.OWNER,
        },
      });

      await tx.user.update({
        where: { id: userId },
        data: { activeCompanyId: company.id },
      });

      return { company, membership };
    });

    return result;
  }

  async listUserCompanies(
    userId: string,
    page: number = 1,
    perPage: number = 10,
  ) {
    const skip = (page - 1) * perPage;

    const [memberships, total] = await Promise.all([
      prisma.membership.findMany({
        where: { userId },
        include: {
          company: true,
        },
        skip,
        take: perPage,
        orderBy: { createdAt: "desc" },
      }),
      prisma.membership.count({
        where: { userId },
      }),
    ]);

    const companies = memberships.map((m) => ({
      ...m.company,
      role: m.role,
      joinedAt: m.createdAt,
    }));

    return {
      companies,
      pagination: {
        page,
        perPage,
        total,
        totalPages: Math.ceil(total / perPage),
      },
    };
  }

  async selectCompany(userId: string, companyId: string) {
    const company = await prisma.company.findUnique({
      where: { id: companyId },
    });

    if (!company) {
      throw new NotFoundError("Company not found");
    }

    const membership = await prisma.membership.findUnique({
      where: {
        userId_companyId: {
          userId,
          companyId,
        },
      },
      include: {
        company: true,
      },
    });

    if (!membership) {
      throw new ForbiddenError("You are not a member of this company");
    }

    await prisma.user.update({
      where: { id: userId },
      data: { activeCompanyId: companyId },
    });

    return membership.company;
  }

  async getCompanyDetails(userId: string, companyId: string) {
    const membership = await prisma.membership.findUnique({
      where: {
        userId_companyId: {
          userId,
          companyId,
        },
      },
    });

    if (!membership) {
      throw new ForbiddenError("You are not a member of this company");
    }

    const company = await prisma.company.findUnique({
      where: { id: companyId },
      include: {
        memberships: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                name: true,
              },
            },
          },
          orderBy: [{ role: "asc" }, { createdAt: "asc" }],
        },
      },
    });

    if (!company) {
      throw new NotFoundError("Company not found");
    }

    return company;
  }

  async inviteUser(
    companyId: string,
    invitingUserId: string,
    email: string,
    role: Role = Role.MEMBER,
  ) {
    const company = await prisma.company.findUnique({
      where: { id: companyId },
    });

    if (!company) {
      throw new NotFoundError("Company not found");
    }

    const inviterMembership = await prisma.membership.findUnique({
      where: {
        userId_companyId: {
          userId: invitingUserId,
          companyId,
        },
      },
    });

    if (!inviterMembership) {
      throw new ForbiddenError("You are not a member of this company");
    }

    if (inviterMembership.role === Role.MEMBER) {
      throw new ForbiddenError("Members cannot invite users");
    }

    if (inviterMembership.role === Role.ADMIN && role !== Role.MEMBER) {
      throw new ForbiddenError("Admins can only invite Members");
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      const existingMembership = await prisma.membership.findUnique({
        where: {
          userId_companyId: {
            userId: existingUser.id,
            companyId,
          },
        },
      });

      if (existingMembership) {
        throw new ConflictError("User is already a member of this company");
      }
    }

    const existingInvite = await prisma.invite.findUnique({
      where: {
        email_companyId: {
          email,
          companyId,
        },
      },
    });

    if (
      existingInvite &&
      existingInvite.expiresAt > new Date() &&
      !existingInvite.acceptedAt
    ) {
      throw new ConflictError("An invite is already pending for this email");
    }

    if (existingInvite) {
      await prisma.invite.delete({
        where: { id: existingInvite.id },
      });
    }

    const token = generateInviteToken();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const invite = await prisma.invite.create({
      data: {
        email,
        token,
        companyId,
        role,
        expiresAt,
      },
      include: {
        company: true,
      },
    });

    return invite;
  }

  async removeMember(
    companyId: string,
    removerId: string,
    membershipId: string,
  ) {
    const targetMembership = await prisma.membership.findUnique({
      where: { id: membershipId },
      include: { user: true },
    });

    if (!targetMembership || targetMembership.companyId !== companyId) {
      throw new NotFoundError("Membership not found");
    }

    const removerMembership = await prisma.membership.findUnique({
      where: {
        userId_companyId: {
          userId: removerId,
          companyId,
        },
      },
    });

    if (!removerMembership) {
      throw new ForbiddenError("You are not a member of this company");
    }

    if (removerMembership.role === Role.MEMBER) {
      throw new ForbiddenError("Members cannot remove other members");
    }

    if (
      removerMembership.role === Role.ADMIN &&
      targetMembership.role === Role.OWNER
    ) {
      throw new ForbiddenError("Admins cannot remove Owners");
    }

    if (targetMembership.role === Role.OWNER) {
      const ownerCount = await prisma.membership.count({
        where: {
          companyId,
          role: Role.OWNER,
        },
      });

      if (ownerCount === 1) {
        throw new BadRequestError(
          "Cannot remove the last owner of the company",
        );
      }
    }

    await prisma.$transaction(async (tx: any) => {
      await tx.membership.delete({
        where: { id: membershipId },
      });

      if (targetMembership.user.activeCompanyId === companyId) {
        // Buscar outra empresa que o usuário participa
        const otherMembership = await tx.membership.findFirst({
          where: {
            userId: targetMembership.userId,
          },
        });

        await tx.user.update({
          where: { id: targetMembership.userId },
          data: {
            activeCompanyId: otherMembership ? otherMembership.companyId : null,
          },
        });
      }
    });

    return {
      message: "Member removed successfully",
    };
  }
}
