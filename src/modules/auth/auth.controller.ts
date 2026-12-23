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

const login = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.loginUser(req.body);

  res.cookie("accessToken", result.accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 72 * 60 * 60 * 1000,
  });

  sendResponse({
    res,
    statusCode: 200,
    success: true,
    message: "Login Successful",
    data: {
      user: result.user,
    },
  });
});

const getMe = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.getMe(req.user!.userId);

  sendResponse({
    res,
    statusCode: 200,
    success: true,
    message: "User profile retrieved successfully",
    data: result,
  });
});

const logOut = catchAsync(async (req: Request, res: Response) => {
  res.clearCookie("accessToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });

  sendResponse({
    res,
    statusCode: 200,
    success: true,
    message: "Logout successful",
  });
});

const googleLogin = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.googleLoginUser(req.body.credential);

  res.cookie("accessToken", result.accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 72 * 60 * 60 * 1000,
  });

  sendResponse({
    res,
    statusCode: 200,
    success: true,
    message: "Google login successful",
    data: {
      user: result.user,
    },
  });
});

export default {
  register,
  login,
  getMe,
  logOut,
  googleLogin,
};
