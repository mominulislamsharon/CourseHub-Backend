import { Router } from "express";
import validateRequest from "../../middlewares/validateRequest";
import registerValidationSchema, {
  googleLoginValidationSchema,
  loginValidationSchema,
} from "./auth.validation";
import authController from "./auth.controller";
import authMiddlware from "../../middlewares/auth.middlwares";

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

router.get("/me", authMiddlware, authController.getMe);

router.post("/logout", authMiddlware, authController.logOut);

router.post(
  "/google",
  validateRequest(googleLoginValidationSchema),
  authController.googleLogin,
);

export default router;
