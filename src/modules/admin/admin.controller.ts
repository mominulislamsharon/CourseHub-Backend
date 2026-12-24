import { Request, Response } from "express";
import catchAsync from "../../uitils/catchAsync";
import adminService from "./admin.service";
import sendResponse from "../../uitils/sendResponse";

const getAllUsers = catchAsync(async (req: Request, res: Response) => {
  const result = await adminService.getAllUsers(req.query);

  sendResponse({
    res,
    statusCode: 200,
    success: true,
    message: "Users retrieved successfully",
    data: result,
  });
});

const updateUserRole = catchAsync(async (req: Request, res: Response) => {
  const userId = req.params.userId as string;
  const { role } = req.body;

  const result = await adminService.updateUserRole(
    userId,
    role,
    req.user!.userId,
  );

  sendResponse({
    res,
    statusCode: 200,
    success: true,
    message: "User role updated successfully",
    data: result,
  });
});

const updateUserStatus = catchAsync(async (req: Request, res: Response) => {
  const userId = req.params.userId as string;
  const { isBlocked } = req.body;

  const result = await adminService.updateUserStatus(
    userId,
    isBlocked,
    req.user!.userId,
  );

  sendResponse({
    res,
    statusCode: 200,
    success: true,
    message: isBlocked
      ? "User blocked successfully"
      : "User unblocked successfully",
    data: result,
  });
});

const getAllPayments = catchAsync(async (req: Request, res: Response) => {
  const result = await adminService.getAllPayments(req.query);

  sendResponse({
    res,
    statusCode: 200,
    success: true,
    message: "Payments retrieved successfully",
    data: result,
  });
});

export default {
  getAllUsers,
  updateUserRole,
  updateUserStatus,
  getAllPayments,
};
