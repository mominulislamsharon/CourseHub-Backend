import { Router } from "express";
import { USER_ROLE } from "../user/user.interface";
import validateRequest from "../../middlewares/validateRequest";
import {
  getAllUsersValidationSchema,
  updateUserRoleValidationSchema,
  updateUserStatusValidationSchema,
} from "./admin.validation";
import adminController from "./admin.controller";
import authorizeRoles from "../../middlewares/authorizeRoles";
import authMiddlware from "../../middlewares/auth.middlwares";

const router = Router();

router.get(
  "/users",
  authMiddlware,
  authorizeRoles(USER_ROLE.ADMIN),
  validateRequest(getAllUsersValidationSchema),
  adminController.getAllUsers,
);

router.patch(
  "/users/:userId/role",
  authMiddlware,
  authorizeRoles(USER_ROLE.ADMIN),
  validateRequest(updateUserRoleValidationSchema),
  adminController.updateUserRole,
);

router.patch(
  "/users/:userId/status",
  authMiddlware,
  authorizeRoles(USER_ROLE.ADMIN),
  validateRequest(updateUserStatusValidationSchema),
  adminController.updateUserStatus,
);

export default router;
