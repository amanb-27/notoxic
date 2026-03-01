import mongoose from "mongoose";

const ipAddressSchema = new mongoose.Schema(
  {
    ip_address: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    userId: {
      type: String,
      required: true,
    },
    blocked: {
      type: Boolean,
      default: false,
    },
    blockedAt: {
      type: Date,
    },
    reason: {
      type: String,
      enum: ["SIGN_UP", "LOGIN", "RESET_PASSWORD", "RESEND_OTP"],
    },
    expiresAt: Date,
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

const IpAddress = mongoose.model("IpAddress", ipAddressSchema);

export default IpAddress;