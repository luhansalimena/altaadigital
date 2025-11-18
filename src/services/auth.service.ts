import bcrypt from "bcrypt";
import { prisma } from "../lib/prisma";
import { generateToken } from "../lib/jwt";
import {
  BadRequestError,
  UnauthorizedError,
  ConflictError,
} from "../lib/errors";

export class AuthService {
  async signup(email: string, name: string, password: string) {
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictError("User already exists with this email");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        name,
        password: hashedPassword,
      },
      select: {
        id: true,
        email: true,
        name: true,
        activeCompanyId: true,
        createdAt: true,
      },
    });

    const token = generateToken({ userId: user.id, email: user.email });

    return { user, token };
  }

  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedError("Invalid credentials");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedError("Invalid credentials");
    }

    const token = generateToken({ userId: user.id, email: user.email });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        activeCompanyId: user.activeCompanyId,
      },
      token,
    };
  }

  async acceptInvite(
    token: string,
    userId?: string,
    name?: string,
    password?: string,
  ) {
    const invite = await prisma.invite.findUnique({
      where: { token },
      include: { company: true },
    });

    if (!invite) {
      throw new BadRequestError("Invalid invite token");
    }

    if (invite.expiresAt < new Date()) {
      throw new BadRequestError("Invite has expired");
    }

    if (invite.acceptedAt) {
      throw new BadRequestError("Invite has already been accepted");
    }

    let user;

    if (userId) {
      user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new BadRequestError("User not found");
      }

      if (user.email !== invite.email) {
        throw new BadRequestError(
          "This invite is for a different email address",
        );
      }
    } else {
      if (!name || !password) {
        throw new BadRequestError(
          "Name and password are required to create account",
        );
      }

      const existingUser = await prisma.user.findUnique({
        where: { email: invite.email },
      });

      if (existingUser) {
        throw new ConflictError(
          "User already exists with this email. Please login first.",
        );
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      user = await prisma.user.create({
        data: {
          email: invite.email,
          name,
          password: hashedPassword,
        },
      });
    }

    const existingMembership = await prisma.membership.findUnique({
      where: {
        userId_companyId: {
          userId: user.id,
          companyId: invite.companyId,
        },
      },
    });

    if (existingMembership) {
      throw new ConflictError("User is already a member of this company");
    }

    const result = await prisma.$transaction(async (tx) => {
      const membership = await tx.membership.create({
        data: {
          userId: user.id,
          companyId: invite.companyId,
          role: invite.role,
        },
        include: {
          company: true,
          user: {
            select: {
              id: true,
              email: true,
              name: true,
            },
          },
        },
      });

      await tx.invite.update({
        where: { id: invite.id },
        data: { acceptedAt: new Date() },
      });

      if (!user.activeCompanyId) {
        await tx.user.update({
          where: { id: user.id },
          data: { activeCompanyId: invite.companyId },
        });
      }

      return membership;
    });

    const authToken = generateToken({ userId: user.id, email: user.email });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        activeCompanyId: user.activeCompanyId || invite.companyId,
      },
      membership: result,
      token: authToken,
    };
  }
}
