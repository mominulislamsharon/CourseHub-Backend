import bcrypt from "bcryptjs";
import AppError from "../../errors/AppError";
import User from "../user/user.model";
import { IRegisterPayload } from "./auth.interface";
import { USER_ROLE } from "../user/user.interface";

const registerUser = async (payload: IRegisterPayload) => {
  const { name, email, password } = payload;

  const normalizedEmail = email.toLowerCase().trim();

  const existingUser = await User.findOne({
    email: normalizedEmail,
  });

  if (existingUser) {
    throw new AppError(409, "Email already registered");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    name,
    email: normalizedEmail,
    password: hashedPassword,
    role: USER_ROLE.STUDENT,
  });

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
};

export default {
  registerUser,
};
