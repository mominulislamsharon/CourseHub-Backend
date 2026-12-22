import { NextFunction, Request, Response } from "express";
import { ZodType } from "zod";
import AppError from "../errors/AppError";

const validateRequest = (schema: ZodType) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params,
    });

    if (!result.success) {
      const errorMessage = result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      }));

      return next(
        new AppError(
          400,
          errorMessage.map((error) => error.message).join(", "),
        ),
      );
    }
    next();
  };
};

export default validateRequest;
