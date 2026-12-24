import { Router } from "express";

import dashboardController from "./dashboard.controller";
import authMiddlware from "../../middlewares/auth.middlwares";
import authorizeRoles from "../../middlewares/authorizeRoles";
import { USER_ROLE } from "../user/user.interface";

const router = Router();

// All dashboard routes require authentication
router.use(authMiddlware);

router.get(
  "/student",
  authorizeRoles(USER_ROLE.STUDENT),
  dashboardController.getStudentDashboard,
);

router.get(
  "/instructor",
  authorizeRoles(USER_ROLE.INSTRUCTOR),
  dashboardController.getInstructorDashboard,
);

router.get(
  "/admin",
  authorizeRoles(USER_ROLE.ADMIN),
  dashboardController.getAdminDashboard,
);

export default router;
