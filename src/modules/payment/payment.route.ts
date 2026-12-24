import { Router } from "express";
import authMiddlware from "../../middlewares/auth.middlwares";
import { USER_ROLE } from "../user/user.interface";
import authorizeRoles from "../../middlewares/authorizeRoles";
import validateRequest from "../../middlewares/validateRequest";
import { createPaymentValidationSchema } from "./payment.validation";
import paymentController from "./payment.controller";

const router = Router();

router.post(
  "/initiate",
  authMiddlware,
  authorizeRoles(USER_ROLE.STUDENT),
  validateRequest(createPaymentValidationSchema),
  paymentController.initiatePayment,
);

// SSLCommerz public callbacks
router.post("/success", paymentController.successCallback);

router.post("/fail", paymentController.failCallback);

router.post("/cancel", paymentController.cancelCallback);

router.post("/ipn", paymentController.ipnCallback);

export default router;
