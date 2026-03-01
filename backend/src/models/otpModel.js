import mongoose from "mongoose";

const otpSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, required: true },
    email: { type: String, index: true },
    purpose: { type: String, enum: ["VERIFY", "RESET"] },

    otpHash: { type: String, required: true },
    sessionId: { type: String, required: true },
    attempts: { type: Number, default: 0 },
    resendCount: { type: Number, default: 0 },

    blockedUntil: Date,
    expiresAt: Date,
    isOtpVerified: {
      type: Boolean,
      default: false,
    },
    deleteAt: {
      type: Date,
      default: () => Date.now() + 12 * 60 * 60 * 1000, // 12 hours
      required: true,
      index: { expires: 0 },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

const OTP = mongoose.model("OTP", otpSchema);

export default OTP;
