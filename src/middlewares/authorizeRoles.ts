import { NextFunction, Request, Response } from "express";
import AppError from "../errors/AppError";
import { USER_ROLE } from "../modules/user/user.interface";

const authorizeRoles = (...allowedRoles: USER_ROLE[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    // authentication middlware before user informatin add

    if (!req.user) {
      return next(new AppError(401, "Your are not authorized"));
    }

    // user role cheching

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(403, "You do not have permission to access this resource"),
      );
    }

    next();
  };
};

export default authorizeRoles;
