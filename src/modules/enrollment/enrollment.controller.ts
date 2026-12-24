import { Request, Response } from "express";
import catchAsync from "../../uitils/catchAsync";
import enrollmentService from "./enrollment.service";
import sendResponse from "../../uitils/sendResponse";

const createEnrollment = catchAsync(async (req: Request, res: Response) => {
  const result = await enrollmentService.createEnrollment(
    req.body.courseId,
    req.user!.userId,
  );

  sendResponse({
    res,
    statusCode: 201,
    success: true,
    message: "Enrollment created successfully",
    data: result,
  });
});

const getMyEnrollments = catchAsync(async (req: Request, res: Response) => {
  const result = await enrollmentService.getMyEnrollments(req.user!.userId);

  sendResponse({
    res,
    statusCode: 200,
    success: true,
    message: "My enrollments retrieved successfully",
    data: result,
  });
});

const getSingleEnrollment = catchAsync(async (req: Request, res: Response) => {
  const result = await enrollmentService.getSingleEnrollment(
    req.params.enrollmentId as string,
    req.user!.userId,
  );

  sendResponse({
    res,
    statusCode: 200,
    success: true,
    message: "Enrollment retrieved successfully",
    data: result,
  });
});

const cancelEnrollment = catchAsync(async (req: Request, res: Response) => {
  const result = await enrollmentService.cancelEnrollment(
    req.params.enrollmentId as string,
    req.user!.userId,
  );

  sendResponse({
    res,
    statusCode: 200,
    success: true,
    message: "Enrollment cancelled successfully",
    data: result,
  });
});

const deleteEnrollment = catchAsync(async (req: Request, res: Response) => {
  const result = await enrollmentService.deleteEnrollment(
    req.params.enrollmentId as string,
    req.user!.userId,
  );

  sendResponse({
    res,
    statusCode: 200,
    success: true,
    message: "Enrollment deleted successfully",
    data: result,
  });
});

export default {
  createEnrollment,
  getMyEnrollments,
  getSingleEnrollment,
  cancelEnrollment,
  deleteEnrollment,
};
