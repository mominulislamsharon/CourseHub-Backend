import AppError from "../../errors/AppError";
import Payment from "../payment/payment.model";
import { USER_ROLE } from "../user/user.interface";
import User from "../user/user.model";
import { IAdminUserQuery } from "./admin.interface";

const getAllUsers = async (query: IAdminUserQuery) => {
  const {
    page = 1,
    limit = 10,
    searchTerm,
    role,
    isBlocked,
    sortBy = "createdAt",
    sortOrder = "desc",
  } = query;

  const skip = (page - 1) * limit;

  //filtering
  const filter: Record<string, any> = {};

  //search by name or mail
  // Search by name or email
  if (searchTerm) {
    filter.$or = [
      { name: { $regex: searchTerm, $options: "i" } },
      { email: { $regex: searchTerm, $options: "i" } },
    ];
  }

  //filter by role
  if (role) {
    filter.role = role;
  }

  // filter by account status
  if (isBlocked !== undefined) {
    filter.isBlocked = isBlocked;
  }

  // sorting
  const sort: Record<string, 1 | -1> = {
    [sortBy]: sortOrder === "asc" ? 1 : -1,
  };

  // get users and total count
  const [users, totalUsers] = await Promise.all([
    User.find(filter).select("-password").sort(sort).skip(skip).limit(limit),

    User.countDocuments(filter),
  ]);

  return {
    meta: {
      page,
      limit,
      totalUsers,
      totalPages: Math.ceil(totalUsers / limit),
    },
    users,
  };
};

const updateUserRole = async (
  userId: string,
  role: USER_ROLE,
  currentAdminId: string,
) => {
  if (userId === currentAdminId) {
    throw new AppError(400, "You cannot change your own role");
  }

  const user = await User.findById(userId);

  if (!user) {
    throw new AppError(404, "User not found");
  }

  user.role = role;
  await user.save();

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    isBlocked: user.isBlocked,
  };
};

const updateUserStatus = async (
  userId: string,
  isBlocked: boolean,
  currentAdminId: string,
) => {
  if (userId === currentAdminId) {
    throw new AppError(400, "You cannot block your own account");
  }

  const user = await User.findById(userId);

  if (!user) {
    throw new AppError(404, "User not found");
  }

  user.isBlocked = isBlocked;
  await user.save();

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    isBlocked: user.isBlocked,
  };
};

const getAllPayments = async (query: any) => {
  const {
    page = 1,
    limit = 10,
    searchTerm,
    status,
    sortOrder = "desc",
  } = query;

  const filter: any = {};

  if (status) {
    filter.status = status;
  }

  if (searchTerm) {
    filter.transactionId = {
      $regex: searchTerm,
      $options: "i",
    };
  }

  const skip = (page - 1) * limit;

  const [payments, total] = await Promise.all([
    Payment.find(filter)
      .select("-gatewayResponse")
      .populate("student", "name email")
      .populate({
        path: "enrollment",
        select: "amount status paymentStatus course",
        populate: {
          path: "course",
          select: "title category",
        },
      })
      .sort({ createdAt: sortOrder === "asc" ? 1 : -1 })
      .skip(skip)
      .limit(limit),

    Payment.countDocuments(filter),
  ]);

  return {
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
    payments,
  };
};

export default {
  getAllUsers,
  updateUserRole,
  updateUserStatus,
  getAllPayments,
};
