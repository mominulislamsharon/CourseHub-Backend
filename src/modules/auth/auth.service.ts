import bcrypt from "bcryptjs";
import AppError from "../../errors/AppError";
import User from "../user/user.model";
import { ILoginPayload, IRegisterPayload } from "./auth.interface";
import { USER_ROLE } from "../user/user.interface";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";

// Google OAuth Client
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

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

const loginUser = async (payload: ILoginPayload) => {
  const { email, password } = payload;

  const user = await User.findOne({
    email: email.toLowerCase().trim(),
  }).select("+password");

  if (!user || !user.password) {
    throw new AppError(401, "Invalid email or password");
  }

  const isPasswordMatched = await bcrypt.compare(password, user.password);

  if (!isPasswordMatched) {
    throw new AppError(401, "Invalid email or password");
  }

  if (user.isBlocked) {
    throw new AppError(403, "Your account has been blocked");
  }

  const jwtSecret = process.env.JWT_ACCESS_SECRET;

  if (!jwtSecret) {
    throw new AppError(500, "JWT secret is not configured");
  }

  const accessToken = jwt.sign(
    {
      userId: user._id.toString(),
      role: user.role,
    },
    jwtSecret,
    {
      expiresIn: (process.env.JWT_ACCESS_EXPIRES_IN ||
        "1d") as jwt.SignOptions["expiresIn"],
    },
  );

  return {
    accessToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

const getMe = async (userId: string) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError(404, "User not found");
  }

  if (user.isBlocked) {
    throw new AppError(403, "Your account has been blocked");
  }

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isBlocked: user.isBlocked,
    profileImage: user.profileImage,
  };
};

const googleLoginUser = async (credential: string) => {
  const ticket = await googleClient.verifyIdToken({
    idToken: credential,
    audience: process.env.GOOGLE_CLIENT_ID,
  });

  const payload = ticket.getPayload();

  if (!payload || !payload.email || !payload.email_verified) {
    throw new AppError(401, "Invalid Google account");
  }

  const { sub: googleId, email, name, picture } = payload;

  let user = await User.findOne({
    $or: [{ googleId }, { email: email.toLowerCase() }],
  });

  if (user) {
    if (user.googleId && user.googleId !== googleId) {
      throw new AppError(409, "Google account mismatch");
    }

    if (!user.googleId) {
      user.googleId = googleId;
      if (picture) user.profileImage = picture;
      await user.save();
    }
  } else {
    user = await User.create({
      name: name || "Google User",
      email: email.toLowerCase(),
      googleId,
      profileImage: picture,
      role: USER_ROLE.STUDENT,
    });
  }

  if (user.isBlocked) {
    throw new AppError(403, "Your account has been blocked");
  }

  const jwtSecret = process.env.JWT_ACCESS_SECRET;

  if (!jwtSecret) {
    throw new AppError(500, "JWT secret is not configured");
  }

  const accessToken = jwt.sign(
    {
      userId: user._id.toString(),
      role: user.role,
    },
    jwtSecret,
    {
      expiresIn: (process.env.JWT_ACCESS_EXPIRES_IN ||
        "1d") as jwt.SignOptions["expiresIn"],
    },
  );

  return {
    accessToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export default {
  registerUser,
  loginUser,
  getMe,
  googleLoginUser,
};
