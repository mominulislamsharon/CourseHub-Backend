import { Schema, model } from "mongoose";
import { IPayment, PAYMENT_TRANSACTION_STATUS } from "./payment.interface";

const paymentSchema = new Schema<IPayment>(
  {
    enrollment: {
      type: Schema.Types.ObjectId,
      ref: "Enrollment",
      required: true,
    },
    student: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    transactionId: {
      type: String,
      required: true,
      unique: true,
    },
    validationId: {
      type: String,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: "BDT",
    },
    status: {
      type: String,
      enum: Object.values(PAYMENT_TRANSACTION_STATUS),
      default: PAYMENT_TRANSACTION_STATUS.PENDING,
    },
    gatewayResponse: {
      type: Schema.Types.Mixed,
    },
    validatedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
);

paymentSchema.index(
  { enrollment: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: "pending",
    },
  },
);

const Payment = model<IPayment>("Payment", paymentSchema);

export default Payment;
