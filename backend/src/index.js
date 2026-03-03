import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import { configDotenv } from "dotenv";
import userRouter from "./routes/userRoutes.js";
import apiKeyRouter from "./routes/apiKeyRoutes.js";
configDotenv();
const app = express();
const PORT = process.env.PORT || 5555;
// app.set("trust proxy", 1);

app.use(cors());

app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({
    message: "Welcome we are going to start the project.",
    ip_address: req.ip,
  });
});

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "Server is healthy",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/users", userRouter);
app.use("/api/keys", apiKeyRouter);

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server is runing on port http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.log(`Something went wrong ${err}`);
  });
