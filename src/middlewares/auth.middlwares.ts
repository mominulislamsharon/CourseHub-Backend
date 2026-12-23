import { NextFunction, Request, Response } from "express";
import { USER_ROLE } from "../modules/user/user.interface";
import AppError from "../errors/AppError";
import jwt from "jsonwebtoken";
import User from "../modules/user/user.model";

interface IJwtPayload {
  userId: string;
  role: USER_ROLE;
}

const authMiddlware = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    // authorization header take token
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer")) {
      throw new AppError(401, "You are not authorized");
    }

    const token = authHeader.split(" ")[1];

    //take to jwt secret
    const secret = process.env.JWT_ACCESS_SECRET;

    if (!secret) {
      throw new AppError(500, "JWT secret is not configured");
    }

    // verify token
    const decoded = jwt.verify(token, secret) as IJwtPayload;

    // database findone user
    const user = await User.findById(decoded.userId);

    if (!user) {
      throw new AppError(401, "User not found");
    }

    // blocked user checking
    if (user.isBlocked) {
      throw new AppError(403, "Your account has beddn blocked");
    }

    // request add user information
    req.user = {
      userId: user._id.toString(),
      role: user.role,
    };

    next();
  } catch (error) {
    next(error);
  }
};

export default authMiddlware;
