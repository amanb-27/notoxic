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

const router = Router();

router.post("/verify-email", verifyEmail);
router.post("/verify-otp", verifyOtp);
router.post("/complete-registration", completeAccount);
router.post("/resend-otp", resendOtp);
router.post("/reset-password", sendOtpForResetPassword);
router.post("/verify-reset-otp", verifyOtpAndResetPassword);

router.post("/login", loginLimiter, login);

router.get("/credits-counts", limiter, authMiddleware, creditsCount);
router.put("/change-password", limiter, authMiddleware, changePassword);

export default router;
