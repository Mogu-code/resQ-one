import { Request, Response } from "express";
import { UserRole } from "@prisma/client";
import { prisma } from "../utils/prisma-client";
import { hashPassword, comparePassword, signAccessToken } from "../utils/auth";
import { ApiError } from "../utils/api-error";
import { toUserDto } from "../utils/mappers";
import { AuthResponseDto } from "@disaster-platform/shared-types";

export async function register(req: Request, res: Response) {
  const { name, email, password, phone, role } = req.body as {
    name: string;
    email: string;
    password: string;
    phone?: string;
    role?: UserRole;
  };

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw ApiError.conflict("An account with this email already exists");
  }

  // Only citizens can self-register with an elevated role blocked — any role
  // other than CITIZEN must be provisioned by a SYSTEM_ADMIN via the admin
  // user-management endpoint (not implemented in this phase) or the seed script.
  const assignedRole: UserRole = role && role === "CITIZEN" ? role : UserRole.CITIZEN;

  const passwordHash = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      phone,
      role: assignedRole,
    },
  });

  const accessToken = signAccessToken({ sub: user.id, role: user.role, agencyId: user.agencyId });

  const response: AuthResponseDto = {
    accessToken,
    user: toUserDto(user),
  };

  return res.status(201).json(response);
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body as { email: string; password: string };

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw ApiError.unauthorized("Invalid email or password");
  }

  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) {
    throw ApiError.unauthorized("Invalid email or password");
  }

  const accessToken = signAccessToken({ sub: user.id, role: user.role, agencyId: user.agencyId });

  const response: AuthResponseDto = {
    accessToken,
    user: toUserDto(user),
  };

  return res.status(200).json(response);
}

export async function me(req: Request, res: Response) {
  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  if (!user) {
    throw ApiError.notFound("User not found");
  }
  return res.status(200).json(toUserDto(user));
}
