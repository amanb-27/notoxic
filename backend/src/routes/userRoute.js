import { Router } from "express";
import {
  changePassword,
  completeAccount,
  creditsCount,
  login,
  resendOtp,
  sendOtpForResetPassword,
  verifyEmail,
  verifyOtp,
  verifyOtpAndResetPassword,
} from "../controllers/userController.js";
import {
  loginLimiter,
  generalApiLimiter as limiter,
} from "../config/rateLimits.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const userRouter = Router();

userRouter.post("/verify-email", verifyEmail);
userRouter.post("/verify-otp", verifyOtp);
userRouter.post("/complete-registration", completeAccount);
userRouter.post("/resend-otp", resendOtp);
userRouter.post("/reset-password", sendOtpForResetPassword);
userRouter.post("/verify-reset-otp", verifyOtpAndResetPassword);

userRouter.post("/login", loginLimiter, login);

userRouter.get("/credits-counts", limiter, authMiddleware, creditsCount);
userRouter.put("/change-password", limiter, authMiddleware, changePassword);

export default userRouter;
