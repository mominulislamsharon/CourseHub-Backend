import { Request, Response } from "express";
import catchAsync from "../../uitils/catchAsync";
import sendResponse from "../../uitils/sendResponse";
import courseService from "./course.service";
import { ICourseQuery } from "./course.interface";

const createCourse = catchAsync(async (req: Request, res: Response) => {
  const result = await courseService.createCourse(req.body, req.user!.userId);

  sendResponse({
    res,
    statusCode: 201,
    success: true,
    message: "Course created successfully",
    data: result,
  });
});

const getMyCourses = catchAsync(async (req: Request, res: Response) => {
  const result = await courseService.getMyCourses(req.user!.userId);

  sendResponse({
    res,
    statusCode: 200,
    success: true,
    message: "Your courses retrieved successfully",
    data: result,
  });
});

const getSingleCourse = catchAsync(async (req: Request, res: Response) => {
  const courseId = req.params.courseId as string;

  const result = await courseService.getSingleCourse(
    courseId,
    req.user!.userId,
  );

  sendResponse({
    res,
    statusCode: 200,
    success: true,
    message: "Course retrieved successfully",
    data: result,
  });
});

const updateCourse = catchAsync(async (req: Request, res: Response) => {
  const courseId = req.params.courseId as string;

  const result = await courseService.updateCourse(
    courseId,
    req.user!.userId,
    req.body,
  );

  sendResponse({
    res,
    statusCode: 200,
    success: true,
    message: "Course updated successfully",
    data: result,
  });
});

const deleteCourse = catchAsync(async (req: Request, res: Response) => {
  const courseId = req.params.courseId as string;

  const result = await courseService.deleteCourse(courseId, req.user!.userId);

  sendResponse({
    res,
    statusCode: 200,
    success: true,
    message: "Course deleted successfully",
    data: result,
  });
});

export const getAllPublishedCourses = catchAsync(
  async (req: Request, res: Response) => {
    const result = await courseService.getAllPublishedCourses(
      req.query as unknown as ICourseQuery,
    );

    sendResponse({
      res,
      statusCode: 200,
      success: true,
      message: "Published courses retrieved successfully",
      data: result,
    });
  },
);

export const getPublishedCourseDetails = catchAsync(
  async (req: Request, res: Response) => {
    const courseId = req.params.courseId as string;

    const result = await courseService.getPublishedCourseDetails(courseId);

    sendResponse({
      res,
      statusCode: 200,
      success: true,
      message: "Course details retrieved successfully",
      data: result,
    });
  },
);

export default {
  createCourse,
  getMyCourses,
  getSingleCourse,
  updateCourse,
  deleteCourse,
  getAllPublishedCourses,
  getPublishedCourseDetails,
};
