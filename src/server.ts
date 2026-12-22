import dns from "node:dns";
dns.setServers(["8.8.8.8", "8.8.4.4"]);

import dotenv from "dotenv";
dotenv.config();

const PORT = process.env.PORT || 5000;
import app from "./app";
import connectDB from "./config/db";

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`CourseHub server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("");
    process.exit(1);
  }
};

startServer();
