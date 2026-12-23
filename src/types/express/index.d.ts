import { USER_ROLE } from "../../modules/user/user.interface";

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        role: USER_ROLE;
      };
    }
  }
}

export {};
