import { Request, Response, NextFunction } from "express";
import { AuthService } from "../services/auth.service";
import { AuthRequest } from "../middlewares/authenticate";
import { z } from "zod";
import { BadRequestError } from "../lib/errors";

const authService = new AuthService();

const signupSchema = z.object({
  email: z.string().email("Invalid email format"),
  name: z.string().min(2, "Name must be at least 2 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const loginSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(1, "Password is required"),
});

const acceptInviteSchema = z.object({
  token: z.string().min(1, "Token is required"),
  name: z.string().min(2).optional(),
  password: z.string().min(6).optional(),
});

export class AuthController {
  async signup(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = signupSchema.parse(req.body);

      const result = await authService.signup(
        validatedData.email,
        validatedData.name,
        validatedData.password,
      );

      res.cookie("token", result.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return res.status(201).json({
        status: "success",
        data: {
          user: result.user,
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return next(new BadRequestError(error.errors[0].message));
      }
      next(error);
    }
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = loginSchema.parse(req.body);

      const result = await authService.login(
        validatedData.email,
        validatedData.password,
      );

      res.cookie("token", result.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return res.status(200).json({
        status: "success",
        data: {
          user: result.user,
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return next(new BadRequestError(error.errors[0].message));
      }
      next(error);
    }
  }

  async logout(_req: Request, res: Response) {
    res.clearCookie("token");
    return res.status(200).json({
      status: "success",
      message: "Logged out successfully",
    });
  }

  async me(req: AuthRequest, res: Response) {
    return res.status(200).json({
      status: "success",
      data: {
        user: req.user,
      },
    });
  }

  async acceptInvite(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = acceptInviteSchema.parse(req.body);

      const userId = (req as AuthRequest).user?.id;

      const result = await authService.acceptInvite(
        validatedData.token,
        userId,
        validatedData.name,
        validatedData.password,
      );

      res.cookie("token", result.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return res.status(200).json({
        status: "success",
        data: {
          user: result.user,
          membership: result.membership,
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return next(new BadRequestError(error.errors[0].message));
      }
      next(error);
    }
  }
}
