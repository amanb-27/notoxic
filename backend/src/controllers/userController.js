import User from "../models/userModel.js";
import {
  sendOtpEmailWithBlockIpLink,
  sendResetPasswordOtpWithBlockLink,
  sendWelcomeMail,
} from "../utils/sendEmail.js";
import crypto from "crypto";
import bcrypt from "bcrypt";
import OTP from "../models/otpModel.js";
import {
  MAX_RESEND_ATTEMPTS,
  MAX_VERIFY_ATTEMPTS,
} from "../utils/constants.js";
import IpAddress from "../models/blockIpAddressModel.js";
import { normalizeEmail } from "../utils/normalizeEmail.js";
import generateOtp from "../utils/generateOtp.js";
import { formatDateTime, minutesRemaining } from "../utils/formatDate.js";
import jwt from "jsonwebtoken";

export const verifyEmail = async (req, res) => {
  try {
    // STEP 1️⃣ Normalize email
    const email = normalizeEmail(req.body.email);

    // STEP 2️⃣ Extract client IP safely
    const ip_address =
      req.headers["x-forwarded-for"]?.split(",")[0].trim() ||
      req.socket.remoteAddress;

    // STEP 3️⃣ Validate input
    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is missing.",
      });
    }

    // STEP 4️⃣ Atomically upsert IP record (prevents duplicates)
    // “Find the IP record for this email.
    // If it exists → refresh its expiry.
    // If it doesn’t exist → create it.
    // And give me the final version.”
    const ipRecord = await IpAddress.findOneAndUpdate(
      { ip_address, email },
      {
        $setOnInsert: {
          ip_address,
          email,
          blocked: false,
          reason: "SIGN_UP",
        },
        $set: {
          expiresAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        },
      },
      { upsert: true, returnDocument: "after" },
    );

    // STEP 5️⃣ If IP is blocked → reject
    if (ipRecord.blocked) {
      return res.status(403).json({
        success: false,
        message: "You are blocked from using this email address.",
      });
    }

    // STEP 6️⃣ Check existing user
    let user = await User.findOne({ email });

    if (user) {
      if (user.status === "VERIFIED") {
        return res.status(409).json({
          success: false,
          message: "Email already registered.",
        });
      }

      if (user.status === "BLOCKED") {
        return res.status(403).json({
          success: false,
          message: "This email address is blocked.",
        });
      }
    } else {
      // STEP 7️⃣ Create PENDING user
      user = await User.create({
        email,
        status: "PENDING_VERIFICATION",
      });
    }

    // STEP 8️⃣ Check existing OTP record
    const existingOtp = await OTP.findOne({
      userId: user._id,
      purpose: "VERIFY",
    }).lean();

    // STEP 9️⃣ Check temporary block
    if (existingOtp?.blockedUntil > new Date()) {
      return res.status(403).json({
        success: false,
        message: "Too many failed attempts. Verification blocked temporarily.",
      });
    }

    // STEP 🔟 Check resend limit
    if (existingOtp && existingOtp.resendCount >= MAX_RESEND_ATTEMPTS) {
      return res.status(429).json({
        success: false,
        message: "OTP resend limit reached. Try again later.",
      });
    }

    // STEP 1️⃣1️⃣ Generate OTP
    const otp = generateOtp();
    const otpHash = await bcrypt.hash(otp, 10);
    const sessionId = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    // STEP 1️⃣2️⃣ Atomically update OTP
    // “Find the VERIFY OTP for this user.
    // If it exists → update it with a new OTP.
    // If it doesn’t exist → create one.
    // And increase resend count.”
    await OTP.findOneAndUpdate(
      { userId: user._id, purpose: "VERIFY" },
      {
        $set: {
          userId: user._id,
          email,
          purpose: "VERIFY",
          otpHash,
          sessionId,
          expiresAt,
          attempts: 0,
          isOtpVerified: false, // ✅ reset verification state
        },
        $inc: { resendCount: 1 },
      },
      { upsert: true, returnDocument: "after" },
    );

    // STEP 1️⃣3️⃣ Send email
    const link = `https://www.shylovr.com/block_ip?id=${ipRecord._id}&sessionId=${sessionId}`;

    await sendOtpEmailWithBlockIpLink(email, otp, link);

    // STEP 1️⃣4️⃣ Respond
    return res.status(201).json({
      success: true,
      sessionId,
      expiresAt,
    });
  } catch (error) {
    console.error("Verify Email Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

export const verifyOtp = async (req, res) => {
  try {
    // STEP 1 — Extract values
    const { otp, sessionId } = req.body;
    const ip_address = req.ip;

    // STEP 2 — Validate input
    if (!sessionId || typeof sessionId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Valid sessionId is required",
      });
    }

    if (!otp || typeof otp !== "string") {
      return res.status(400).json({
        success: false,
        message: "Valid OTP is required",
      });
    }

    // STEP 3 — Find session
    const record = await OTP.findOne({ sessionId });

    if (!record) {
      return res.status(401).json({
        success: false,
        message: "Session expired. Please restart verification.",
      });
    }

    // STEP 4 — Check IP block
    const ipRecord = await IpAddress.findOne({
      ip_address,
      email: record.email,
      userId: record.userId,
    });

    if (ipRecord?.blocked) {
      return res.status(403).json({
        success: false,
        message: "This IP is blocked for this action",
      });
    }

    // STEP 5 — Check block timer
    if (record.blockedUntil && record.blockedUntil > new Date()) {
      return res.status(429).json({
        success: false,
        message: `Temporarily blocked to verify this email till ${formatDateTime(record.blockedUntil)}. Try later.`,
      });
    }

    // STEP 6 — Prevent reuse
    if (record.isOtpVerified) {
      return res.status(409).json({
        success: false,
        message: "OTP already verified",
      });
    }

    // STEP 7 — Check expiration
    if (record.expiresAt < new Date()) {
      return res.status(410).json({
        success: false,
        message: "OTP expired",
      });
    }

    // STEP 7 — Check block timer
    // if (record.blockedUntil && record.blockedUntil > new Date()) {
    //   return res.status(429).json({
    //     success: false,
    //     message: `Temporarily blocked to verify this email till ${record.blockedUntil}. Try later.`,
    //   });
    // }

    // STEP 8 — Check attempt limit
    if (record.attempts >= MAX_VERIFY_ATTEMPTS) {
      const blockedUntil = new Date(Date.now() + 12 * 60 * 60 * 1000);
      await OTP.findByIdAndUpdate(record._id, {
        blockedUntil: blockedUntil,
        deleteAt: blockedUntil,
      });

      return res.status(429).json({
        success: false,
        message: `Maximum attempts exceeded. Temporarily blocked, try ${formatDateTime(record.blockedUntil)}`,
      });
    }

    // STEP 9 — Verify OTP
    const isValid = await bcrypt.compare(otp.trim(), record.otpHash);

    if (!isValid) {
      await OTP.findByIdAndUpdate(record._id, {
        $inc: { attempts: 1 },
      });

      return res.status(401).json({
        success: false,
        message: "Wrong OTP",
      });
    }

    // STEP 10 — Mark verified atomically
    await OTP.findByIdAndUpdate(record._id, {
      isOtpVerified: true,
    });

    // STEP 11 — Success
    return res.status(200).json({
      success: true,
      message: "OTP verified successfully",
    });
  } catch (err) {
    console.error("Verify OTP error:", err);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
      ...(process.env.NODE_ENV === "development" && {
        error: err.message,
      }),
    });
  }
};

export const resendOtp = async (req, res) => {
  try {
    // STEP 1 — Validate sessionId
    const { sessionId } = req.body;
    const ip_address = req.ip;

    if (!sessionId || typeof sessionId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Valid session ID is required",
      });
    }

    // STEP 2 — Find OTP session
    const record = await OTP.findOne({ sessionId });

    if (!record) {
      return res.status(401).json({
        success: false,
        message: "Session expired. Please restart verification.",
      });
    }

    // STEP 3 — Check IP block
    const ipRecord = await IpAddress.findOne({
      ip_address,
      email: record.email,
      userId: record.userId,
    });

    if (ipRecord?.blocked) {
      return res.status(403).json({
        success: false,
        message: "This IP is blocked for this action",
      });
    }

    // STEP 4 — Validate session purpose
    if (!["RESET", "VERIFY"].includes(record.purpose)) {
      return res.status(403).json({
        success: false,
        message: "Invalid session purpose",
      });
    }

    // STEP 5 — Check block timer
    if (record.blockedUntil && record.blockedUntil > new Date()) {
      return res.status(429).json({
        success: false,
        message: `Temporarily blocked to do this till ${formatDateTime(record.blockedUntil)}. Try later.`,
      });
    }

    // STEP 6 — Check session expiration
    if (record.expiresAt > new Date()) {
      return res.status(410).json({
        success: false,
        message: `OTP already sent. Try again in ${minutesRemaining(record.expiresAt)} minutes.`,
      });
    }

    // STEP 7 — Check resend limit
    if (record.resendCount >= MAX_RESEND_ATTEMPTS) {
      const blockedUntil = new Date(Date.now() + 12 * 60 * 60 * 1000);
      record.blockedUntil = blockedUntil;
      record.deleteAt = blockedUntil;
      await record.save();

      return res.status(429).json({
        success: false,
        message: "Maximum resend attempts reached. Try again later.",
      });
    }

    // STEP 9 — Generate new OTP
    const otp = generateOtp();
    const otpHash = await bcrypt.hash(otp, 10);

    // STEP 10 — Atomic update (prevents race condition)
    const updated = await OTP.findOneAndUpdate(
      { sessionId },
      {
        otpHash,
        $inc: { resendCount: 1 },
        attempts: 0,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000),
      },
      { new: true },
    );

    // STEP 11 — Ensure IP record exists (atomic)
    const ipDoc = await IpAddress.findOneAndUpdate(
      { ip_address, email: record.email, userId: record.userId },
      {
        reason: "RESEND_OTP",
        expiresAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      },
      { new: true, upsert: true },
    );

    // STEP 12 — Create block link
    const link = `https://www.shylovr.com/block_ip?id=${ipDoc._id}&sessionId=${sessionId}`;

    // STEP 13 — Send OTP email
    await sendOtpEmailWithBlockIpLink(record.email, otp, link);

    // STEP 14 — Success response
    return res.status(200).json({
      success: true,
      message: "OTP resent successfully",
      expiresAt: updated.expiresAt,
    });
  } catch (err) {
    console.error("Resend OTP error:", err);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
      ...(process.env.NODE_ENV === "development" && {
        error: err.message,
      }),
    });
  }
};

export const completeAccount = async (req, res) => {
  try {
    // STEP 1 — Extract input
    const { name, password, gender, sessionId } = req.body;
    const ip_address = req.ip;

    // STEP 2 — Validate required fields
    if (!sessionId || typeof sessionId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Session ID is required",
      });
    }

    if (!name || !password || !gender) {
      return res.status(400).json({
        success: false,
        message: "Name, password and gender are required",
      });
    }

    // STEP 3 — Validate name
    if (name.length < 2 || name.length > 50) {
      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 50 characters",
      });
    }

    // STEP 4 — Validate password strength
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long",
      });
    }

    // STEP 5 — Validate gender enum
    const allowedGenders = ["MALE", "FEMALE"];
    const normalizedGender = gender.toUpperCase();

    if (!allowedGenders.includes(normalizedGender)) {
      return res.status(400).json({
        success: false,
        message: "Invalid gender value",
      });
    }

    // STEP 6 — Find OTP session
    const record = await OTP.findOne({ sessionId });

    if (!record) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired session",
      });
    }

    // STEP 7 — Check OTP purpose
    if (record.purpose !== "VERIFY") {
      return res.status(403).json({
        success: false,
        message: "Invalid session purpose",
      });
    }

    // STEP 8 — Check blocked status
    // if (record.blockedUntil && record.blockedUntil > new Date()) {
    //   return res.status(429).json({
    //     success: false,
    //     message: "Too many attempts. Try later.",
    //   });
    // }

    // STEP 9 — Check expiration
    // if (record.expiresAt < new Date()) {
    //   return res.status(410).json({
    //     success: false,
    //     message: "Session expired. Restart signup.",
    //   });
    // }

    // STEP 10 — Ensure OTP verified
    if (!record.isOtpVerified) {
      return res.status(403).json({
        success: false,
        message: "OTP(Email) verification required",
      });
    }

    // STEP 11 — Check IP block
    const ipRecord = await IpAddress.findOne({
      ip_address,
      email: record.email,
      userId: record.userId,
    });

    if (ipRecord?.blocked) {
      return res.status(403).json({
        success: false,
        message: "This IP is blocked for this email",
      });
    }

    // STEP 12 — Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // STEP 13 — Update user safely
    const updatedUser = await User.findByIdAndUpdate(
      record.userId,
      {
        name: name.trim(),
        password: hashedPassword,
        gender: normalizedGender,
        status: "VERIFIED",
      },
      { new: true },
    );

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // STEP 14 — Create api key

    // STEP 15 — Delete OTP session
    await OTP.deleteOne({ _id: record._id });

    // STEP 16 — Success response
    return res.status(200).json({
      success: true,
      message: "Account created successfully",
    });
  } catch (err) {
    console.error("Complete account error:", err);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
      ...(process.env.NODE_ENV === "development" && {
        error: err.message,
      }),
    });
  }
};

export const sendOtpForResetPassword = async (req, res) => {
  try {
    // STEP 1 — Validate Input
    const { email } = req.body;

    if (!email || typeof email !== "string") {
      return res.status(400).json({
        success: false,
        message: "Valid email is required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // STEP 2 — Find verified user
    const user = await User.findOne({
      email: normalizedEmail,
      status: "VERIFIED",
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Verified account not found with this email",
      });
    }

    // STEP 3 — Get client IP
    const ip_address = req.ip;

    // STEP 4 — Check if IP already blocked
    const existingIp = await IpAddress.findOne({
      ip_address,
      email: normalizedEmail,
      userId: user._id,
    });

    if (existingIp?.blocked) {
      return res.status(403).json({
        success: false,
        message: "This IP is blocked for this action",
      });
    }

    // STEP 5 — Create / update IP record
    const ipRecord = await IpAddress.findOneAndUpdate(
      { ip_address, email: normalizedEmail, userId: user._id },
      {
        reason: "RESET_PASSWORD",
        expiresAt: Date.now() + 2 * 24 * 60 * 60 * 1000, // 2 days
      },
      { new: true, upsert: true },
    );

    // STEP 6 — Generate OTP + Hash
    const otp = generateOtp();
    const otpHash = await bcrypt.hash(otp, 10);
    const sessionId = crypto.randomUUID();

    // STEP 7 — Check existing OTP record
    let record = await OTP.findOne({
      userId: user._id,
      purpose: "RESET",
    });

    // STEP 8 — Blocked user check
    if (record?.blockedUntil && record.blockedUntil > new Date()) {
      return res.status(403).json({
        success: false,
        message: "Too many attempts. Try later.",
      });
    }

    // STEP 9 — Active OTP exists
    if (record && record.expiresAt > new Date()) {
      return res.status(409).json({
        success: false,
        message: "OTP already sent. Please wait before requesting again.",
      });
    }

    // STEP 10 — Resend limit check
    if (record && record.resendCount >= MAX_RESEND_ATTEMPTS) {
      return res.status(429).json({
        success: false,
        message: "Maximum OTP requests reached. Try later.",
      });
    }

    // STEP 11 — Create or update OTP record
    record = await OTP.findOneAndUpdate(
      { userId: user._id, purpose: "RESET" },
      {
        email: normalizedEmail,
        otpHash,
        sessionId,
        expiresAt: Date.now() + 5 * 60 * 1000,
        attempts: 0,
        $inc: { resendCount: 1 },
      },
      { new: true, upsert: true },
    );

    // STEP 12 — Generate block-IP link
    const blockLink = `https://www.shylovr.com/block_ip?id=${ipRecord._id}&sessionId=${sessionId}`;

    // STEP 13 — Send OTP Email
    await sendResetPasswordOtpWithBlockLink(normalizedEmail, otp, blockLink);

    // STEP 14 — Success response
    return res.status(200).json({
      success: true,
      message: "OTP sent successfully",
      sessionId,
      expiresAt: record.expiresAt,
    });
  } catch (error) {
    console.error("Send OTP Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong. Please try again later.",
    });
  }
};

export const verifyOtpAndResetPassword = async (req, res) => {
  try {
    // STEP 1 — Extract input
    const { email, password, otp, sessionId } = req.body;

    // STEP 2 — Validate required fields
    if (!sessionId || typeof sessionId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Session ID is required",
      });
    }

    if (!email || !password || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email, password and OTP are required",
      });
    }

    // STEP 3 — Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // STEP 4 — Find OTP record
    const record = await OTP.findOne({ sessionId, purpose: "RESET" });

    if (!record) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired session",
      });
    }

    // STEP 5 — Validate record matches email
    if (record.email !== normalizedEmail) {
      return res.status(403).json({
        success: false,
        message: "Session does not match email",
      });
    }

    // STEP 6 — Check if temporarily blocked
    if (record.blockedUntil && record.blockedUntil > new Date()) {
      return res.status(429).json({
        success: false,
        message: "Too many failed attempts. Try later.",
      });
    }

    // STEP 7 — Check expiration
    if (record.expiresAt < new Date()) {
      return res.status(410).json({
        success: false,
        message: "OTP expired. Request a new one.",
      });
    }

    // STEP 8 — Check attempts limit
    if (record.attempts >= MAX_VERIFY_ATTEMPTS) {
      record.blockedUntil = new Date(Date.now() + 12 * 60 * 60 * 1000); // 12 hours
      await record.save();

      return res.status(429).json({
        success: false,
        message: "Too many attempts. You are temporarily blocked.",
      });
    }

    // STEP 9 — Compare OTP
    const isValid = await bcrypt.compare(otp, record.otpHash);

    if (!isValid) {
      record.attempts += 1;
      await record.save();

      return res.status(401).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    // STEP 10 — Validate password strength
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long",
      });
    }

    // STEP 11 — Hash new password
    const hashedPassword = await bcrypt.hash(password, 10);

    // STEP 12 — Update user password safely
    const user = await User.findByIdAndUpdate(
      record.userId,
      { password: hashedPassword },
      { new: true },
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // STEP 13 — Delete OTP record after success
    await OTP.deleteOne({ _id: record._id });

    // STEP 14 — Send success response
    return res.status(200).json({
      success: true,
      message: "Password reset successful",
    });
  } catch (error) {
    console.error("Verify OTP Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong. Please try again later.",
    });
  }
};

export const blockIpAddress = async (req, res) => {
  try {
    // STEP 1 — Extract params
    const { sessionId, id } = req.body;

    // STEP 2 — Validate input
    if (!sessionId || typeof sessionId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Valid sessionId required",
      });
    }

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid link",
      });
    }

    // STEP 3 — Find IP record
    const record = await IpAddress.findById(id);

    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Link invalid or already used",
      });
    }

    // STEP 4 — Check expiration
    if (record.expiresAt < new Date()) {
      return res.status(410).json({
        success: false,
        message: "Security link expired",
      });
    }

    // STEP 5 — Prevent reuse
    if (record.blocked) {
      return res.status(409).json({
        success: false,
        message: "This IP is already blocked",
      });
    }

    // STEP 6 — Verify session belongs to same user
    const otpSession = await OTP.findOne({ sessionId });

    if (!otpSession) {
      return res.status(401).json({
        success: false,
        message: "Session invalid or expired",
      });
    }

    if (otpSession.userId.toString() !== record.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized action",
      });
    }

    // STEP 7 — Block IP atomically
    await IpAddress.findByIdAndUpdate(id, {
      blocked: true,
      blockedAt: new Date(),
    });

    // STEP 8 — Delete OTP session
    await OTP.deleteOne({ sessionId });

    // STEP 9 — If signup attack → delete account
    // if (record.reason === "SIGN_UP") {
    //   await User.findByIdAndDelete(record.userId);
    // }

    // STEP 10 — Success response
    return res.status(200).json({
      success: true,
      message: "IP blocked successfully",
    });
  } catch (err) {
    console.error("Block IP error:", err);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
      ...(process.env.NODE_ENV === "development" && {
        error: err.message,
      }),
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // ---------- validation ----------
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Invalid credentials.",
      });
    }

    // ---------- normalize email ----------
    const normalizedEmail = normalizeEmail(email);

    // ---------- find user ----------
    const user = await User.findOne({ email: normalizedEmail });

    // fake hash to prevent timing attack
    const fakeHash =
      "$2b$10$7EqJtq98hPqEX7fNZaFWoO.H4G5nBqX9j6tY6wZqz0Gq2hJ7f7a7W";

    const hashToCompare = user?.password || fakeHash;

    const isMatch = await bcrypt.compare(password, hashToCompare);

    if (!user || !isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (user.status === "BLOCKED") {
      return res.status(403).json({
        success: false,
        message: "You are blocked to shylovr.",
      });
    }

    // ---------- check verification ----------
    if (user.status !== "VERIFIED") {
      return res.status(403).json({
        success: false,
        message: "Account not verified. Please verify your email.",
      });
    }

    // ---------- create token ----------
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    // ---------- success ----------
    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
    });
  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong. Please try again.",
    });
  }
};

// ✅ Change Password
export const changePassword = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { oldPassword, newPassword } = req.body;

    // ✅ Validate input
    if (!oldPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Old password and new password are required",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 8 characters",
      });
    }

    // if (newPassword.length < 4 || newPassword.length > 8) {
    //   return res.status(400).json({
    //     success: false,
    //     message: "New password must be between 4 and 8 characters",
    //   });
    // }

    // ✅ Get user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // ✅ Check old password
    const isOldPasswordCorrect = await bcrypt.compare(
      oldPassword,
      user.password,
    );
    if (!isOldPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Incorrect password",
      });
    }

    // ✅ Update password
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedNewPassword;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (err) {
    console.error("Change password error:", err);

    return res.status(500).json({
      success: false,
      message: "Change password failed",
      ...(process.env.NODE_ENV === "development" && {
        error: {
          code: 500,
          details: err.message,
        },
      }),
    });
  }
};

// User credits fetch using user id
export const creditsCount = async (req, res) => {
  const { userId } = req.user; // ⬅ Extract userId instead of username

  if (!userId) {
    return res.status(400).json({
      success: false,
      message: "User ID is required",
    });
  }

  try {
    // Fetch ONLY credits field using findById
    const user = await User.findById(userId).select("credits").lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      credits: user.credits || 0,
    });
  } catch (error) {
    console.error("Credits Count error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not fetch credits count",
      ...(process.env.NODE_ENV === "development" && {
        error: {
          code: 500,
          details: error.message,
        },
      }),
    });
  }
};
