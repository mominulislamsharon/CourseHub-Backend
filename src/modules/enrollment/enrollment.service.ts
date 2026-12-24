import AppError from "../../errors/AppError";
import { COURSE_STATUS } from "../course/course.interface";
import Course from "../course/course.model";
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

  const enrollment = await Enrollment.create({
    student: studentId,
    course: course._id,
    instructor: course.instructor,
    amount: course.price,
    status: ENROLLMENT_STATUS.PENDING,
    paymentStatus: PAYMENT_STATUS.UNPAID,
    statusHistory: [
      {
        status: ENROLLMENT_STATUS.PENDING,
        changedBy: studentId,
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

export default {
  createEnrollment,
  getMyEnrollments,
  getSingleEnrollment,
};
