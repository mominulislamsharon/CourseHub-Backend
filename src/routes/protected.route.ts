import { Router } from "express";
import sendResponse from "../uitils/sendResponse";
import catchAsync from "../uitils/catchAsync";
import authMiddlware from "../middlewares/auth.middlwares";

const router = Router();

router.get(
  "/profile",
  authMiddlware,
  catchAsync(async (req, res) => {
    sendResponse({
      res,
      statusCode: 200,
      success: true,
      message: "User profile retrieved successfully",
      data: req.user,
    });
  }),
);

export default router;
