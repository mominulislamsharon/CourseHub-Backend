import { Types } from "mongoose";

export enum PAYMENT_TRANSACTION_STATUS {
  PENDING = "pending",
  SUCCESS = "success",
  FAILED = "failed",
  CANCELLED = "cancelled",
}

export interface IPayment {
  enrollment: Types.ObjectId;
  student: Types.ObjectId;
  transactionId: string;
  validationId?: string;
  amount: number;
  currency: string;
  status: PAYMENT_TRANSACTION_STATUS;
  gatewayResponse?: Record<string, unknown>;
  validatedAt?: Date;
}