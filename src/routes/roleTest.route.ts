import { Router } from "express";
import authMiddlware from "../middlewares/auth.middlwares";
import authorizeRoles from "../middlewares/authorizeRoles";
import { USER_ROLE } from "../modules/user/user.interface";
import catchAsync from "../uitils/catchAsync";
import sendResponse from "../uitils/sendResponse";

const router = Router();

// Student Only
router.get(
  "/student",
  authMiddlware,
  authorizeRoles(USER_ROLE.STUDENT),
  catchAsync(async (req, res) => {
    sendResponse({
      res,
      statusCode: 200,
      success: true,
      message: "Welcome Student!",
      data: req.user,
    });
  }),
);

// Instructor Only
router.get(
  "/instructor",
  authMiddlware,
  authorizeRoles(USER_ROLE.INSTRUCTOR),
  catchAsync(async (req, res) => {
    sendResponse({
      res,
      statusCode: 200,
      success: true,
      message: "Welcome Instructor!",
      data: req.user,
    });
  }),
);

// Admin Only
router.get(
  "/admin",
  authMiddlware,
  authorizeRoles(USER_ROLE.ADMIN),
  catchAsync(async (req, res) => {
    sendResponse({
      res,
      statusCode: 200,
      success: true,
      message: "Welcome Admin!",
      data: req.user,
    });
  }),
);

export default router;
