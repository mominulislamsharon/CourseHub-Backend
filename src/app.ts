import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import notFound from "./middlewares/notFound";
import globalErrorHandler from "./middlewares/globalErrorHandler";
import sendResponse from "./uitils/sendResponse";
import authRouter from "./modules/auth/auth.route";
import protectedRouter from "./routes/protected.route";
import roleTestRouter from "./routes/roleTest.route";
import adminRouter from "./modules/admin/admin.route";
import courseRouter from "./modules/course/course.route";
import enrollmentRouter from "./modules/enrollment/enrollment.route";
import paymentRouter from "./modules/payment/payment.route";
import dashboardRouter from "./modules/dashboard/dashboard.route";

const app = express();

// middlewares
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/api/auth", authRouter);
app.use("/api", protectedRouter);
app.use("/api/role-test", roleTestRouter);
app.use("/api/admin", adminRouter);
app.use("/api/courses", courseRouter);
app.use("/api/enrollments", enrollmentRouter);
app.use("/api/payments", paymentRouter);
app.use("/api/dashboard", dashboardRouter);

app.get("/", (req, res) => {
  sendResponse({
    res,
    statusCode: 200,
    success: true,
    message: "CourseHub API is running!",
  });
});

// not found handler
app.use(notFound);

// global error handler
app.use(globalErrorHandler);

export default app;
