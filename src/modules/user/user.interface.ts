import { Document } from "mongoose";

export enum USER_ROLE {
  STUDENT = "student",
  INSTRUCTOR = "instructor",
  ADMIN = "admin",
}

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  role: USER_ROLE;
  isBlocked: boolean;
  googleId?: string;
  profileImage?: string;
}
