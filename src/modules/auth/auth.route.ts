import { Router } from "express";
import validateRequest from "../../middlewares/validateRequest";
import registerValidationSchema, {
  loginValidationSchema,
} from "./auth.validation";
import authController from "./auth.controller";

const router = Router();

router.post(
  "/register",
  validateRequest(registerValidationSchema),
  authController.register,
);

router.post(
  "/login",
  validateRequest(loginValidationSchema),
  authController.login,
);

export default router;
