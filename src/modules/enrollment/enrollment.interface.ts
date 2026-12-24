import { Types } from "mongoose";

export enum ENROLLMENT_STATUS {
  PENDING = "pending",
  CONFIRMED = "confirmed",
  CANCELLED = "cancelled",
}

export enum PAYMENT_STATUS {
  UNPAID = "unpaid",
  PAID = "paid",
  FAILED = "failed",
  REFUNDED = "refunded",
}

export interface IEnrollmentHistory {
  status: ENROLLMENT_STATUS;
  changedBy: Types.ObjectId;
  note?: string;
  createdAt: Date;
}

export interface IEnrollment {
  student: Types.ObjectId;
  course: Types.ObjectId;
  instructor: Types.ObjectId;
  amount: number;
  status: ENROLLMENT_STATUS;
  paymentStatus: PAYMENT_STATUS;
  statusHistory: IEnrollmentHistory[];
}
