import { Types } from "mongoose";

export enum COURSE_STATUS {
  DRAFT = "draft",
  PUBLISHED = "published",
}

export interface ICourse {
  title: string;
  description: string;
  thumbnail?: string;
  price: number;
  category: string;
  level: "beginner" | "intermediate" | "advanced";
  instructor: Types.ObjectId;
  status: COURSE_STATUS;
}

export interface ICourseQuery {
  page?: number;
  limit?: number;
  searchTerm?: string;
  category?: string;
  level?: "beginner" | "intermediate" | "advanced";
  sortBy?: "price" | "createdAt";
  sortOrder?: "asc" | "desc";
}
