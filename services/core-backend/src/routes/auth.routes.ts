import { Router } from "express";
import { asyncHandler } from "../utils/async-handler";
import { validateRequest } from "../middleware/validate.middleware";
import { requireAuth } from "../middleware/auth.middleware";
import { registerSchema, loginSchema } from "./auth.schemas";
import { register, login, me } from "../controllers/auth.controller";

const router = Router();

router.post("/register", validateRequest({ body: registerSchema }), asyncHandler(register));
router.post("/login", validateRequest({ body: loginSchema }), asyncHandler(login));
router.get("/me", requireAuth, asyncHandler(me));

export default router;
