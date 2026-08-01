import { Request, Response, NextFunction } from "express";
import { UserRole } from "@prisma/client";
import { ApiError } from "../utils/api-error";

/**
 * Restricts a route to one or more roles. Must run after requireAuth.
 *
 * Example: router.post("/incidents/:id/dispatch", requireAuth, requireRole("OPERATOR", "SYSTEM_ADMIN"), handler)
 */
export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(ApiError.unauthorized());
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        ApiError.forbidden(
          `This action requires one of the following roles: ${allowedRoles.join(", ")}`
        )
      );
    }

    return next();
  };
}
