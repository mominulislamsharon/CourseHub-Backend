import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import notFound from "./middlewares/notFound";
import globalErrorHandler from "./middlewares/globalErrorHandler";
import sendResponse from "./uitils/sendResponse";
import authRouter from "./modules/auth/auth.route";

const app = express();

// middlewares
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  }),
);

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRouter);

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
