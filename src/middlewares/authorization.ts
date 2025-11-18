import { Response, NextFunction } from 'express';
import { AuthRequest } from './authenticate';
import { ForbiddenError, BadRequestError } from '../lib/errors';
import { prisma } from '../lib/prisma';
import { Role } from '@prisma/client';

export const requireActiveCompany = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user?.activeCompanyId) {
      throw new BadRequestError('No active company selected');
    }
    next();
  } catch (error) {
    next(error);
  }
};

export const requireCompanyMembership = (companyIdParam: string = 'id') => {
  return async (req: AuthRequest, _res: Response, next: NextFunction) => {
    try {
      const companyId = req.params[companyIdParam];
      
      if (!companyId) {
        throw new BadRequestError('Company ID is required');
      }

      const membership = await prisma.membership.findUnique({
        where: {
          userId_companyId: {
            userId: req.user!.id,
            companyId: companyId,
          },
        },
      });

      if (!membership) {
        throw new ForbiddenError('You are not a member of this company');
      }

      (req as any).membership = membership;

      next();
    } catch (error) {
      next(error);
    }
  };
};

export const requireRole = (allowedRoles: Role[]) => {
  return async (req: AuthRequest, _res: Response, next: NextFunction) => {
    try {
      const membership = (req as any).membership;

      if (!membership) {
        throw new ForbiddenError('Membership information not found');
      }

      if (!allowedRoles.includes(membership.role)) {
        throw new ForbiddenError(`Requires one of the following roles: ${allowedRoles.join(', ')}`);
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};
