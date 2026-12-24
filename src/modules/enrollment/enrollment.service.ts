import { Types } from "mongoose";
import AppError from "../../errors/AppError";
import { COURSE_STATUS } from "../course/course.interface";
import Course from "../course/course.model";
import { PAYMENT_TRANSACTION_STATUS } from "../payment/payment.interface";
import Payment from "../payment/payment.model";
import { ENROLLMENT_STATUS, PAYMENT_STATUS } from "./enrollment.interface";
import Enrollment from "./enrollment.model";

const createEnrollment = async (courseId: string, studentId: string) => {
  const course = await Course.findOne({
    _id: courseId,
    status: COURSE_STATUS.PUBLISHED,
  });

  if (!course) {
    throw new AppError(404, "Published course not found");
  }

  const existingEnrollment = await Enrollment.findOne({
    student: studentId,
    course: courseId,
  });

  if (existingEnrollment) {
    throw new AppError(409, "You have already enrolled in this course");
  }

  const studentObjectId = new Types.ObjectId(studentId);

  const enrollment = await Enrollment.create({
    student: studentObjectId,
    course: course._id,
    instructor: course.instructor,
    amount: course.price,
    status: ENROLLMENT_STATUS.PENDING,
    paymentStatus: PAYMENT_STATUS.UNPAID,
    statusHistory: [
      {
        status: ENROLLMENT_STATUS.PENDING,
        changedBy: studentObjectId,
        note: "Enrollment created. Awaiting payment.",
      },
    ],
  });

  return enrollment;
};

const getMyEnrollments = async (studentId: string) => {
  const enrollments = await Enrollment.find({
    student: studentId,
  })
    .populate("course", "title thumbnail price category level")
    .populate("instructor", "name email")
    .sort({ createdAt: -1 });

  return enrollments;
};

const getSingleEnrollment = async (enrollmentId: string, studentId: string) => {
  const enrollment = await Enrollment.findOne({
    _id: enrollmentId,
    student: studentId,
  })
    .populate("course", "title thumbnail price category level")
    .populate("instructor", "name email");

  if (!enrollment) {
    throw new AppError(404, "Enrollment not found");
  }

  return enrollment;
};

// Check whether an active payment session exists
const checkPendingPayment = async (enrollmentId: string) => {
  const pendingPayment = await Payment.findOne({
    enrollment: enrollmentId,
    status: PAYMENT_TRANSACTION_STATUS.PENDING,
  });

  if (pendingPayment) {
    throw new AppError(
      409,
      "An active payment session exists. Complete or resolve the payment first.",
    );
  }
};

// Student can cancel their own pending enrollment
const cancelEnrollment = async (enrollmentId: string, studentId: string) => {
  const enrollment = await Enrollment.findOne({
    _id: enrollmentId,
    student: studentId,
  });

  if (!enrollment) {
    throw new AppError(404, "Enrollment not found");
  }

  if (
    enrollment.status !== ENROLLMENT_STATUS.PENDING ||
    enrollment.paymentStatus !== PAYMENT_STATUS.UNPAID
  ) {
    throw new AppError(
      400,
      "Only pending and unpaid enrollments can be cancelled",
    );
  }

  await checkPendingPayment(enrollmentId);

  enrollment.status = ENROLLMENT_STATUS.CANCELLED;
  enrollment.statusHistory.push({
    status: ENROLLMENT_STATUS.CANCELLED,
    changedBy: new Types.ObjectId(studentId),
    note: "Enrollment cancelled by student.",
    createdAt: new Date(),
  });

  await enrollment.save();

  return enrollment;
};

// Student can delete their own pending and unpaid enrollment
const deleteEnrollment = async (enrollmentId: string, studentId: string) => {
  const enrollment = await Enrollment.findOne({
    _id: enrollmentId,
    student: studentId,
  });

  if (!enrollment) {
    throw new AppError(404, "Enrollment not found");
  }

  if (
    enrollment.status !== ENROLLMENT_STATUS.PENDING ||
    enrollment.paymentStatus !== PAYMENT_STATUS.UNPAID
  ) {
    throw new AppError(
      400,
      "Only pending and unpaid enrollments can be deleted",
    );
  }

  await checkPendingPayment(enrollmentId);

  await Enrollment.deleteOne({ _id: enrollmentId });

  return enrollment;
};

export default {
  createEnrollment,
  getMyEnrollments,
  getSingleEnrollment,
  cancelEnrollment,
  deleteEnrollment,
};
