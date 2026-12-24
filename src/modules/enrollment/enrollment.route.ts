import { Router } from "express";
import validateRequest from "../../middlewares/validateRequest";
import {
  createEnrollmentValidationSchema,
  enrollmentIdValidationSchema,
} from "./enrollment.validation";
import enrollmentController from "./enrollment.controller";
import authMiddlware from "../../middlewares/auth.middlwares";
import authorizeRoles from "../../middlewares/authorizeRoles";
import { USER_ROLE } from "../user/user.interface";

const router = Router();

router.use(authMiddlware);
router.use(authorizeRoles(USER_ROLE.STUDENT));

router.post(
  "/",
  validateRequest(createEnrollmentValidationSchema),
  enrollmentController.createEnrollment,
);

router.get("/my-enrollments", enrollmentController.getMyEnrollments);

router.patch(
  "/:enrollmentId/cancel",
  validateRequest(enrollmentIdValidationSchema),
  enrollmentController.cancelEnrollment,
);

router.delete(
  "/:enrollmentId",
  validateRequest(enrollmentIdValidationSchema),
  enrollmentController.deleteEnrollment,
);

router.get(
  "/:enrollmentId",
  validateRequest(enrollmentIdValidationSchema),
  enrollmentController.getSingleEnrollment,
);

export default router;
