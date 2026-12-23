import { USER_ROLE } from "../user/user.interface";

export interface IAdminUserQuery {
  page?: number;
  limit?: number;
  searchTerm?: string;
  role?: USER_ROLE;
  isBlocked?: boolean;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}