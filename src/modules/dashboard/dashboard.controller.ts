import { Request, Response } from "express";
import catchAsync from "../../uitils/catchAsync";
import sendResponse from "../../uitils/sendResponse";
import dashboardService from "./dashboard.service";

const getStudentDashboard = catchAsync(async (req: Request, res: Response) => {
  const result = await dashboardService.getStudentDashboard(req.user!.userId);

  sendResponse({
    res,
    statusCode: 200,
    success: true,
    message: "Student dashboard data retrieved successfully",
    data: result,
  });
});

const getInstructorDashboard = catchAsync(
  async (req: Request, res: Response) => {
    const result = await dashboardService.getInstructorDashboard(
      req.user!.userId,
    );

    sendResponse({
      res,
      statusCode: 200,
      success: true,
      message: "Instructor dashboard data retrieved successfully",
      data: result,
    });
  },
);

const getAdminDashboard = catchAsync(async (req: Request, res: Response) => {
  const result = await dashboardService.getAdminDashboard();

  sendResponse({
    res,
    statusCode: 200,
    success: true,
    message: "Admin dashboard data retrieved successfully",
    data: result,
  });
});

export default {
  getStudentDashboard,
  getInstructorDashboard,
  getAdminDashboard,
};
