import { randomBytes } from "crypto";
import axios from "axios";
import AppError from "../../errors/AppError";
import {
  ENROLLMENT_STATUS,
  PAYMENT_STATUS,
} from "../enrollment/enrollment.interface";
import Enrollment from "../enrollment/enrollment.model";
import User from "../user/user.model";
import Payment from "./payment.model";
import { PAYMENT_TRANSACTION_STATUS } from "./payment.interface";

const initiatePayment = async (enrollmentId: string, studentId: string) => {
  const enrollment = await Enrollment.findOne({
    _id: enrollmentId,
    student: studentId,
  });

  if (!enrollment) {
    throw new AppError(404, "Enrollment not found");
  }

  if (enrollment.status !== ENROLLMENT_STATUS.PENDING) {
    throw new AppError(400, "Enrollment is not pending");
  }

  if (enrollment.paymentStatus === PAYMENT_STATUS.PAID) {
    throw new AppError(400, "This enrollment is already paid");
  }

  const existingPendingPayment = await Payment.findOne({
    enrollment: enrollment._id,
    status: PAYMENT_TRANSACTION_STATUS.PENDING,
  });

  if (existingPendingPayment) {
    throw new AppError(409, "A payment is already pending for this enrollment");
  }

  const student = await User.findById(studentId);

  if (!student) {
    throw new AppError(404, "Student not found");
  }

  const storeId = process.env.SSLCOMMERZ_STORE_ID;
  const storePassword = process.env.SSLCOMMERZ_STORE_PASSWORD;
  const backendUrl = process.env.BACKEND_URL;
  const frontendUrl = process.env.FRONTEND_URL;

  if (!storeId || !storePassword || !backendUrl || !frontendUrl) {
    throw new AppError(500, "Payment configuration is missing");
  }

  const transactionId = `CH${Date.now()}${randomBytes(3).toString("hex")}`;

  const payment = await Payment.create({
    enrollment: enrollment._id,
    student: student._id,
    transactionId,
    amount: enrollment.amount,
    currency: "BDT",
    status: PAYMENT_TRANSACTION_STATUS.PENDING,
  });

  const isLive = process.env.SSLCOMMERZ_IS_LIVE === "true";

  const apiUrl = isLive
    ? "https://securepay.sslcommerz.com/gwprocess/v4/api.php"
    : "https://sandbox.sslcommerz.com/gwprocess/v4/api.php";

  const paymentData = new URLSearchParams({
    store_id: storeId,
    store_passwd: storePassword,
    total_amount: String(enrollment.amount),
    currency: "BDT",
    tran_id: transactionId,

    success_url: `${backendUrl}/api/payments/success`,
    fail_url: `${backendUrl}/api/payments/fail`,
    cancel_url: `${backendUrl}/api/payments/cancel`,
    ipn_url: `${backendUrl}/api/payments/ipn`,

    cus_name: student.name,
    cus_email: student.email,
    cus_add1: "Dhaka",
    cus_city: "Dhaka",
    cus_postcode: "1000",
    cus_country: "Bangladesh",
    cus_phone: "01700000000",

    shipping_method: "NO",
    product_name: "Course Enrollment",
    product_category: "Education",
    product_profile: "general",
  });

  try {
    const response = await axios.post(apiUrl, paymentData, {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      timeout: 30000,
    });

    const gatewayUrl = response.data?.GatewayPageURL;

    if (response.data?.status !== "SUCCESS" || !gatewayUrl) {
      await Payment.findByIdAndUpdate(payment._id, {
        status: PAYMENT_TRANSACTION_STATUS.FAILED,
        gatewayResponse: response.data,
      });

      throw new AppError(
        400,
        response.data?.failedreason || "Payment session creation failed",
      );
    }

    await Payment.findByIdAndUpdate(payment._id, {
      gatewayResponse: response.data,
    });

    return {
      transactionId,
      amount: enrollment.amount,
      currency: "BDT",
      gatewayUrl,
    };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    await Payment.findByIdAndUpdate(payment._id, {
      status: PAYMENT_TRANSACTION_STATUS.FAILED,
    });

    throw new AppError(502, "Unable to connect to payment gateway");
  }
};

const verifyPayment = async (valId: string) => {
  const storeId = process.env.SSLCOMMERZ_STORE_ID;
  const storePassword = process.env.SSLCOMMERZ_STORE_PASSWORD;

  if (!storeId || !storePassword) {
    throw new AppError(500, "Payment configuration is missing");
  }

  const isLive = process.env.SSLCOMMERZ_IS_LIVE === "true";

  const validationUrl = isLive
    ? "https://securepay.sslcommerz.com/validator/api/validationserverAPI.php"
    : "https://sandbox.sslcommerz.com/validator/api/validationserverAPI.php";

  let gatewayData;

  try {
    const response = await axios.get(validationUrl, {
      params: {
        val_id: valId,
        store_id: storeId,
        store_passwd: storePassword,
        format: "json",
      },
      timeout: 30000,
    });

    gatewayData = response.data;
  } catch (error) {
    throw new AppError(502, "Unable to verify payment with gateway");
  }

  if (gatewayData?.status !== "VALID" && gatewayData?.status !== "VALIDATED") {
    throw new AppError(400, "Payment verification failed");
  }

  const payment = await Payment.findOne({
    transactionId: gatewayData.tran_id,
  });

  if (!payment) {
    throw new AppError(404, "Payment transaction not found");
  }

  const gatewayAmount = Number(gatewayData.amount);
  const databaseAmount = Number(payment.amount);

  if (
    !Number.isFinite(gatewayAmount) ||
    Math.abs(gatewayAmount - databaseAmount) > 0.01 ||
    gatewayData.currency_type !== payment.currency
  ) {
    throw new AppError(400, "Payment amount or currency mismatch");
  }

  if (
    !gatewayData.val_id ||
    gatewayData.tran_id !== payment.transactionId ||
    gatewayData.val_id !== valId
  ) {
    throw new AppError(400, "Invalid payment transaction");
  }

  if (payment.status === PAYMENT_TRANSACTION_STATUS.SUCCESS) {
    return {
      message: "Payment already verified",
      transactionId: payment.transactionId,
    };
  }

  const enrollment = await Enrollment.findById(payment.enrollment);

  if (!enrollment) {
    throw new AppError(404, "Enrollment not found");
  }

  if (
    enrollment.paymentStatus !== PAYMENT_STATUS.PAID ||
    enrollment.status !== ENROLLMENT_STATUS.CONFIRMED
  ) {
    await Enrollment.findByIdAndUpdate(enrollment._id, {
      $set: {
        paymentStatus: PAYMENT_STATUS.PAID,
        status: ENROLLMENT_STATUS.CONFIRMED,
      },
      $push: {
        statusHistory: {
          status: ENROLLMENT_STATUS.CONFIRMED,
          changedBy: enrollment.student,
          note: "Enrollment confirmed after SSLCommerz payment verification",
          createdAt: new Date(),
        },
      },
    });
  }

  await Payment.findByIdAndUpdate(payment._id, {
    $set: {
      status: PAYMENT_TRANSACTION_STATUS.SUCCESS,
      validationId: gatewayData.val_id,
      validatedAt: new Date(),
      gatewayResponse: gatewayData,
    },
  });

  return {
    message: "Payment verified successfully",
    transactionId: payment.transactionId,
  };
};

const verifyFailedPayment = async (
  transactionId: string,
  expectedStatus:
    | PAYMENT_TRANSACTION_STATUS.FAILED
    | PAYMENT_TRANSACTION_STATUS.CANCELLED,
) => {
  const storeId = process.env.SSLCOMMERZ_STORE_ID;
  const storePassword = process.env.SSLCOMMERZ_STORE_PASSWORD;

  if (!storeId || !storePassword) {
    throw new AppError(500, "Payment configuration is missing");
  }

  const payment = await Payment.findOne({ transactionId });

  if (!payment) {
    throw new AppError(404, "Payment transaction not found");
  }

  // Never overwrite a successful payment
  if (payment.status === PAYMENT_TRANSACTION_STATUS.SUCCESS) {
    throw new AppError(409, "Payment is already successful");
  }

  // Avoid changing an already processed transaction
  if (payment.status !== PAYMENT_TRANSACTION_STATUS.PENDING) {
    return {
      message: "Payment is already processed",
      transactionId,
      status: payment.status,
    };
  }

  const isLive = process.env.SSLCOMMERZ_IS_LIVE === "true";

  const transactionQueryUrl = isLive
    ? "https://securepay.sslcommerz.com/validator/api/merchantTransIDvalidationAPI.php"
    : "https://sandbox.sslcommerz.com/validator/api/merchantTransIDvalidationAPI.php";

  let gatewayData;

  try {
    const response = await axios.get(transactionQueryUrl, {
      params: {
        tran_id: transactionId,
        store_id: storeId,
        store_passwd: storePassword,
        format: "json",
      },
      timeout: 30000,
    });

    gatewayData = response.data;
  } catch (error) {
    throw new AppError(502, "Unable to verify transaction with SSLCommerz");
  }

  if (gatewayData?.APIConnect !== "DONE") {
    throw new AppError(502, "SSLCommerz transaction query failed");
  }

  const transactions = Array.isArray(gatewayData.element)
    ? gatewayData.element
    : [];

  const matchingTransactions = transactions
    .filter((item: any) => item.tran_id === transactionId)
    .sort(
      (a: any, b: any) =>
        new Date(b.tran_date).getTime() - new Date(a.tran_date).getTime(),
    );

  const latestTransaction = matchingTransactions[0];

  if (!latestTransaction) {
    throw new AppError(404, "Transaction not found in SSLCommerz");
  }

  // Verify transaction amount and currency
  const gatewayAmount = Number(latestTransaction.amount);
  const databaseAmount = Number(payment.amount);

  if (
    !Number.isFinite(gatewayAmount) ||
    Math.abs(gatewayAmount - databaseAmount) > 0.01 ||
    latestTransaction.currency_type !== payment.currency
  ) {
    throw new AppError(400, "Payment amount or currency mismatch");
  }

  // Gateway confirms payment was successful
  if (
    latestTransaction.status === "VALID" ||
    latestTransaction.status === "VALIDATED"
  ) {
    if (!latestTransaction.val_id) {
      throw new AppError(400, "Payment validation ID is missing");
    }

    return await verifyPayment(latestTransaction.val_id);
  }

  // Do not mark a pending transaction as failed/cancelled
  // until SSLCommerz confirms its final status.
  if (latestTransaction.status !== "FAILED") {
    throw new AppError(
      400,
      "Payment is not yet confirmed as failed by SSLCommerz",
    );
  }

  const finalStatus = expectedStatus;

  await Payment.findByIdAndUpdate(payment._id, {
    $set: {
      status: finalStatus,
      gatewayResponse: latestTransaction,
    },
  });

  await Enrollment.findByIdAndUpdate(payment.enrollment, {
    $set: {
      paymentStatus: PAYMENT_STATUS.FAILED,
    },
  });

  return {
    message: "Payment status updated after gateway verification",
    transactionId,
    status: finalStatus,
  };
};

export default {
  initiatePayment,
  verifyPayment,
  verifyFailedPayment,
};
