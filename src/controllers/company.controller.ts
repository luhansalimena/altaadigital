import { Response, NextFunction } from "express";
import { CompanyService } from "../services/company.service";
import { AuthRequest } from "../middlewares/authenticate";
import { z } from "zod";
import { BadRequestError } from "../lib/errors";
import { Role } from "@prisma/client";
import { prisma } from "../lib/prisma";

const companyService = new CompanyService();

const createCompanySchema = z.object({
  name: z.string().min(2, "Company name must be at least 2 characters"),
  logo: z.string().url("Logo must be a valid URL").optional(),
});

const inviteUserSchema = z.object({
  email: z.string().email("Invalid email format"),
  role: z.enum(["OWNER", "ADMIN", "MEMBER"]).optional(),
});

const listCompaniesSchema = z.object({
  page: z.string().optional(),
  perPage: z.string().optional(),
});

export class CompanyController {
  async createCompany(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const validatedData = createCompanySchema.parse(req.body);

      const result = await companyService.createCompany(
        req.user!.id,
        validatedData.name,
        validatedData.logo,
      );

      return res.status(201).json({
        status: "success",
        data: result,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return next(new BadRequestError(error.errors[0].message));
      }
      next(error);
    }
  }

  async listCompanies(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const validatedData = listCompaniesSchema.parse(req.query);

      const page = validatedData.page ? parseInt(validatedData.page) : 1;
      const perPage = validatedData.perPage
        ? parseInt(validatedData.perPage)
        : 10;

      if (page < 1 || perPage < 1 || perPage > 100) {
        throw new BadRequestError("Invalid pagination parameters");
      }

      const result = await companyService.listUserCompanies(
        req.user!.id,
        page,
        perPage,
      );

      return res.status(200).json({
        status: "success",
        data: result,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return next(new BadRequestError(error.errors[0].message));
      }
      next(error);
    }
  }

  async selectCompany(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const company = await companyService.selectCompany(req.user!.id, id);

      const user = await prisma.user.findUnique({
        where: { id: req.user!.id },
        select: {
          id: true,
          email: true,
          activeCompanyId: true,
        },
      });

      return res.status(200).json({
        status: "success",
        data: {
          company,
          user,
        },
      });
    } catch (error) {
      return next(error);
    }
  }

  async getCompanyDetails(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const company = await companyService.getCompanyDetails(req.user!.id, id);

      // Transform memberships to members format expected by frontend
      const members = company.memberships.map((membership) => ({
        id: membership.id,
        userId: membership.user.id,
        email: membership.user.email,
        name: membership.user.name,
        role: membership.role,
        joinedAt: membership.createdAt,
      }));

      return res.status(200).json({
        status: "success",
        data: {
          company: {
            id: company.id,
            name: company.name,
            logo: company.logo,
            createdAt: company.createdAt,
            updatedAt: company.updatedAt,
            members,
          },
        },
      });
    } catch (error) {
      return next(error);
    }
  }

  async inviteUser(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const validatedData = inviteUserSchema.parse(req.body);

      const role = validatedData.role
        ? (validatedData.role as Role)
        : Role.MEMBER;

      const invite = await companyService.inviteUser(
        id,
        req.user!.id,
        validatedData.email,
        role,
      );

      return res.status(201).json({
        status: "success",
        data: {
          invite: {
            id: invite.id,
            email: invite.email,
            token: invite.token,
            role: invite.role,
            expiresAt: invite.expiresAt,
          },
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return next(new BadRequestError(error.errors[0].message));
      }
      next(error);
    }
  }

  async removeMember(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id, membershipId } = req.params;

      const result = await companyService.removeMember(
        id,
        req.user!.id,
        membershipId,
      );

      return res.status(200).json({
        status: "success",
        data: result,
      });
    } catch (error) {
      return next(error);
    }
  }
}
