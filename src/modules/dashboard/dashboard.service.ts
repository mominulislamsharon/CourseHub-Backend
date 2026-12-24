import User from "../user/user.model";
import Course from "../course/course.model";
import Enrollment from "../enrollment/enrollment.model";
import Payment from "../payment/payment.model";

import { USER_ROLE } from "../user/user.interface";
import { COURSE_STATUS } from "../course/course.interface";
import {
  ENROLLMENT_STATUS,
  PAYMENT_STATUS,
} from "../enrollment/enrollment.interface";
import { PAYMENT_TRANSACTION_STATUS } from "../payment/payment.interface";
import {
  IAdminDashboard,
  IInstructorDashboard,
  IStudentDashboard,
} from "./dashboard.interface";

const getStudentDashboard = async (
  studentId: string,
): Promise<IStudentDashboard> => {
  const [
    totalEnrollments,
    confirmedEnrollments,
    pendingPayments,
    recentEnrollments,
  ] = await Promise.all([
    Enrollment.countDocuments({ student: studentId }),

    Enrollment.countDocuments({
      student: studentId,
      status: ENROLLMENT_STATUS.CONFIRMED,
    }),

    Payment.countDocuments({
      student: studentId,
      status: PAYMENT_TRANSACTION_STATUS.PENDING,
    }),

    Enrollment.find({ student: studentId })
      .populate<{
        course: IStudentDashboard["recentEnrollments"][number]["course"];
      }>("course", "title thumbnail")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean<IStudentDashboard["recentEnrollments"]>(),
  ]);

  return {
    totalEnrollments,
    confirmedEnrollments,
    pendingPayments,
    recentEnrollments,
  };
};

const getInstructorDashboard = async (
  instructorId: string,
): Promise<IInstructorDashboard> => {
  const [
    totalCourses,
    publishedCourses,
    draftCourses,
    enrolledStudents,
    recentEnrollments,
  ] = await Promise.all([
    Course.countDocuments({ instructor: instructorId }),

    Course.countDocuments({
      instructor: instructorId,
      status: COURSE_STATUS.PUBLISHED,
    }),

    Course.countDocuments({
      instructor: instructorId,
      status: COURSE_STATUS.DRAFT,
    }),

    Enrollment.distinct("student", {
      instructor: instructorId,
      paymentStatus: PAYMENT_STATUS.PAID,
    }),

    Enrollment.find({ instructor: instructorId })
      .populate<{
        student: IInstructorDashboard["recentEnrollments"][number]["student"];
      }>("student", "name email")
      .populate<{
        course: IInstructorDashboard["recentEnrollments"][number]["course"];
      }>("course", "title")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean<IInstructorDashboard["recentEnrollments"]>(),
  ]);

  return {
    totalCourses,
    publishedCourses,
    draftCourses,
    totalStudents: enrolledStudents.length,
    recentEnrollments,
  };
};

const getAdminDashboard = async (): Promise<IAdminDashboard> => {
  const [
    totalUsers,
    totalStudents,
    totalInstructors,
    totalCourses,
    totalEnrollments,
    successfulPayments,
    revenueResult,
    recentPayments,
  ] = await Promise.all([
    User.countDocuments(),

    User.countDocuments({ role: USER_ROLE.STUDENT }),

    User.countDocuments({ role: USER_ROLE.INSTRUCTOR }),

    Course.countDocuments(),

    Enrollment.countDocuments(),

    Payment.countDocuments({
      status: PAYMENT_TRANSACTION_STATUS.SUCCESS,
    }),

    Payment.aggregate([
      {
        $match: {
          status: PAYMENT_TRANSACTION_STATUS.SUCCESS,
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$amount" },
        },
      },
    ]),

    Payment.find()
      .select("-gatewayResponse")
      .populate<{
        student: IAdminDashboard["recentPayments"][number]["student"];
      }>("student", "name email")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean<IAdminDashboard["recentPayments"]>(),
  ]);

  return {
    totalUsers,
    totalStudents,
    totalInstructors,
    totalCourses,
    totalEnrollments,
    successfulPayments,
    totalRevenue: revenueResult[0]?.totalRevenue || 0,
    recentPayments,
  };
};

export default {
  getStudentDashboard,
  getInstructorDashboard,
  getAdminDashboard,
};
