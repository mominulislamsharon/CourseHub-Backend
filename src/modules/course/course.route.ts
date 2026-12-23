import { Router } from "express";
import authMiddlware from "../../middlewares/auth.middlwares";
import authorizeRoles from "../../middlewares/authorizeRoles";
import { USER_ROLE } from "../user/user.interface";
import validateRequest from "../../middlewares/validateRequest";
import {
  courseIdValidationSchema,
  createCourseValidationSchema,
  getAllCoursesValidationSchema,
  updateCourseValidationSchema,
} from "./course.validation";
import courseController from "./course.controller";

const router = Router();

// public course
router.get(
  "/",
  validateRequest(getAllCoursesValidationSchema),
  courseController.getAllPublishedCourses,
);

router.get(
  "/published/:courseId",
  validateRequest(courseIdValidationSchema),
  courseController.getPublishedCourseDetails,
);

// instructor route

router.post(
  "/",
  authMiddlware,
  authorizeRoles(USER_ROLE.INSTRUCTOR),
  validateRequest(createCourseValidationSchema),
  courseController.createCourse,
);

router.get(
  "/my-courses",
  authMiddlware,
  authorizeRoles(USER_ROLE.INSTRUCTOR),
  courseController.getMyCourses,
);

router.get(
  "/:courseId",
  authMiddlware,
  authorizeRoles(USER_ROLE.INSTRUCTOR),
  validateRequest(courseIdValidationSchema),
  courseController.getSingleCourse,
);

router.patch(
  "/:courseId",
  authMiddlware,
  authorizeRoles(USER_ROLE.INSTRUCTOR),
  validateRequest(updateCourseValidationSchema),
  courseController.updateCourse,
);

router.delete(
  "/:courseId",
  authMiddlware,
  authorizeRoles(USER_ROLE.INSTRUCTOR),
  validateRequest(courseIdValidationSchema),
  courseController.deleteCourse,
);

export default router;
