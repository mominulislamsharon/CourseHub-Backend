import { Request, Response } from "express";
import catchAsync from "../../uitils/catchAsync";
import sendResponse from "../../uitils/sendResponse";
import paymentService from "./payment.service";
import { PAYMENT_TRANSACTION_STATUS } from "./payment.interface";

const initiatePayment = catchAsync(async (req: Request, res: Response) => {
  const result = await paymentService.initiatePayment(
    req.body.enrollmentId,
    req.user!.userId,
  );

  sendResponse({
    res,
    statusCode: 200,
    success: true,
    message: "Payment session created successfully",
    data: result,
  });
});

// Successful payment callback
const successCallback = catchAsync(async (req: Request, res: Response) => {
  const val_id = req.body?.val_id;

  if (!val_id) {
    res.redirect(
      `${process.env.FRONTEND_URL}/payment/failed?reason=invalid_transaction`,
    );
    return;
  }

  await paymentService.verifyPayment(val_id);

  res.redirect(`${process.env.FRONTEND_URL}/payment/success`);
});

// Failed payment callback
const failCallback = catchAsync(async (req: Request, res: Response) => {
  const tran_id = req.body?.tran_id;

  if (tran_id) {
    await paymentService.verifyFailedPayment(
      tran_id,
      PAYMENT_TRANSACTION_STATUS.FAILED,
    );
  }

  res.redirect(`${process.env.FRONTEND_URL}/payment/failed`);
});

// Cancelled payment callback
const cancelCallback = catchAsync(async (req: Request, res: Response) => {
  const tran_id = req.body?.tran_id;

  if (tran_id) {
    await paymentService.verifyFailedPayment(
      tran_id,
      PAYMENT_TRANSACTION_STATUS.CANCELLED,
    );
  }

  res.redirect(`${process.env.FRONTEND_URL}/payment/cancelled`);
});

// Instant Payment Notification
const ipnCallback = catchAsync(async (req: Request, res: Response) => {
  const { status, val_id, tran_id } = req.body || {};

  if (!tran_id || !status) {
    res.status(200).send("IPN received");
    return;
  }

  if (status === "VALID" && val_id) {
    const result = await paymentService.verifyPayment(val_id);

    res.status(200).json({
      success: true,
      message: result.message,
    });
    return;
  }

  if (status === "FAILED") {
    await paymentService.verifyFailedPayment(
      tran_id,
      PAYMENT_TRANSACTION_STATUS.FAILED,
    );
  } else if (status === "CANCELLED") {
    await paymentService.verifyFailedPayment(
      tran_id,
      PAYMENT_TRANSACTION_STATUS.CANCELLED,
    );
  }

  res.status(200).send("IPN received");
});

export default {
  initiatePayment,
  successCallback,
  failCallback,
  cancelCallback,
  ipnCallback,
};
