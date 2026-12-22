import { ErrorRequestHandler } from "express";
import AppError from "../errors/AppError";

const globalErrorHandler: ErrorRequestHandler = (error, req, res, next) => {
  const statusCode = error instanceof AppError ? error.statusCode : 500;

  const message =
    error instanceof Error ? error.message : "Something went wrong";

  res.status(statusCode).json({
    success: false,
    message,
    error,
    stack:
      process.env.NODE_ENV === "development"
        ? error instanceof Error
          ? error.stack
          : undefined
        : undefined,
  });
};

export default globalErrorHandler;
