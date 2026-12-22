import { Router } from "express";
import validateRequest from "../../middlewares/validateRequest";
import registerValidationSchema from "./auth.validation";
import authController from "./auth.controller";

const router = Router();

router.post(
  "/register",
  validateRequest(registerValidationSchema),
  authController.register,
);

export default router;
