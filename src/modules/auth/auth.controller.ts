import { Request, Response } from "express";
import catchAsync from "../../uitils/catchAsync";
import authService from "./auth.service";
import sendResponse from "../../uitils/sendResponse";

const register = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.registerUser(req.body);

  sendResponse({
    res,
    statusCode: 201,
    success: true,
    message: "Registration successful",
    data: result,
  });
});

export default {
  register,
};
