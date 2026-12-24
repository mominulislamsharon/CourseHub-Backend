import { Types } from "mongoose";

export interface IStudentDashboard {
  totalEnrollments: number;
  confirmedEnrollments: number;
  pendingPayments: number;
  recentEnrollments: {
    _id: Types.ObjectId;
    course: {
      _id: Types.ObjectId;
      title: string;
      thumbnail?: string;
    };
    amount: number;
    status: string;
    paymentStatus: string;
    createdAt: Date;
  }[];
}

export interface IInstructorDashboard {
  totalCourses: number;
  publishedCourses: number;
  draftCourses: number;
  totalStudents: number;
  recentEnrollments: {
    _id: Types.ObjectId;
    student: {
      _id: Types.ObjectId;
      name: string;
      email: string;
    };
    course: {
      _id: Types.ObjectId;
      title: string;
    };
    status: string;
    paymentStatus: string;
    createdAt: Date;
  }[];
}

export interface IAdminDashboard {
  totalUsers: number;
  totalStudents: number;
  totalInstructors: number;
  totalCourses: number;
  totalEnrollments: number;
  successfulPayments: number;
  totalRevenue: number;
  recentPayments: {
    _id: Types.ObjectId;
    transactionId: string;
    amount: number;
    currency: string;
    status: string;
    student: {
      _id: Types.ObjectId;
      name: string;
      email: string;
    };
    createdAt: Date;
  }[];
}
