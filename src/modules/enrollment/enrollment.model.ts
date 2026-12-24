import { Schema, model } from "mongoose";
import {
  IEnrollment,
  ENROLLMENT_STATUS,
  PAYMENT_STATUS,
} from "./enrollment.interface";

const enrollmentHistorySchema = new Schema(
  {
    status: {
      type: String,
      enum: Object.values(ENROLLMENT_STATUS),
      required: true,
    },
    changedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    note: {
      type: String,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
);

const enrollmentSchema = new Schema<IEnrollment>(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    course: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    instructor: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: Object.values(ENROLLMENT_STATUS),
      default: ENROLLMENT_STATUS.PENDING,
    },
    paymentStatus: {
      type: String,
      enum: Object.values(PAYMENT_STATUS),
      default: PAYMENT_STATUS.UNPAID,
    },
    statusHistory: {
      type: [enrollmentHistorySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

// Prevent duplicate enrollment for the same student and course
enrollmentSchema.index(
  { student: 1, course: 1 },
  { unique: true },
);

const Enrollment = model<IEnrollment>(
  "Enrollment",
  enrollmentSchema,
);

export default Enrollment;