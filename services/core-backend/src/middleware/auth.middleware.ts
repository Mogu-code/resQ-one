import { Request, Response, NextFunction } from "express";
import { UserRole } from "@prisma/client";
import { verifyAccessToken } from "../utils/auth";
import { ApiError } from "../utils/api-error";

export interface AuthenticatedUser {
  id: string;
  role: UserRole;
  agencyId: string | null;
}

declare module "express-serve-static-core" {
  interface Request {
    user?: AuthenticatedUser;
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(ApiError.unauthorized("Missing or malformed Authorization header"));
  }

  const token = authHeader.slice("Bearer ".length);

  try {
    const payload = verifyAccessToken(token);
    req.user = {
      id: payload.sub,
      role: payload.role,
      agencyId: payload.agencyId,
    };
    return next();
  } catch {
    return next(ApiError.unauthorized("Invalid or expired token"));
  }
}

/**
 * Optional auth: attaches req.user if a valid token is present, but does not
 * reject the request if absent. Useful for endpoints that behave differently
 * for authenticated vs anonymous callers.
 */
export function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next();
  }

  const token = authHeader.slice("Bearer ".length);

  try {
    const payload = verifyAccessToken(token);
    req.user = {
      id: payload.sub,
      role: payload.role,
      agencyId: payload.agencyId,
    };
  } catch {
    // Ignore invalid token on optional-auth routes; treat as anonymous.
  }

  return next();
}
