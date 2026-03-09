import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import { configDotenv } from "dotenv";
import userRouter from "./routes/userRoutes.js";
import apiKeyRouter from "./routes/apiKeyRoutes.js";
import { handlerGetAllCreditPlans } from "./controllers/creditsPlanController.js";
import paymentRouter from "./routes/paymentRoute.js";
configDotenv();
const app = express();
const PORT = process.env.PORT || 5555;
// app.set("trust proxy", 1);

app.use(cors());

app.use("/api/payment", paymentRouter); // payment router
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
app.get("/api/credits/plans", handlerGetAllCreditPlans);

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
