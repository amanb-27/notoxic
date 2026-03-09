import dotenv from "dotenv";
import { Resend } from "resend";

dotenv.config();

const resend = new Resend(process.env.RESEND_API_KEY);

/**
 * Send email using Resend
 * @param {Object} options
 * @param {string|string[]} options.to
 * @param {string} options.subject
 * @param {string} options.html
 * @param {string} [options.from]
 * @returns {Promise<{success:boolean,data?:any,error?:string}>}
 */
export const sendEmail = async ({
  to,
  subject,
  html,
  from = "Your App <onboarding@resend.dev>",
}) => {
  try {
    if (!to || !subject || !html) {
      throw new Error("Missing required email fields");
    }

    const response = await resend.emails.send({
      from,
      to,
      subject,
      html,
    });

    return {
      success: true,
      data: response,
    };
  } catch (err) {
    console.error("Email Error:", err);

    return {
      success: false,
      error: err.message || "Failed to send email",
    };
  }
};

export const sendOtpEmailWithBlockIpLink = async (
  email,
  otp,
  link,
  minutes = 5,
) => {
  try {
    /* ---------------- VALIDATION ---------------- */
    if (!email || !otp || !link) {
      throw new Error("Missing required parameters");
    }
    console.log("OTP:", otp);

    /* ---------------- TEMPLATE ---------------- */
    const html = `
    <div style="font-family:Arial,sans-serif;background:#f4f6f8;padding:40px">
      <div style="max-width:500px;margin:auto;background:#fff;padding:30px;border-radius:10px;text-align:center">

        <h2 style="color:#333">Verify Your Email</h2>

        <p style="color:#666;font-size:15px">
          Use the verification code below to continue.
        </p>

        <div style="font-size:32px;font-weight:bold;letter-spacing:8px;
                    margin:25px 0;color:#4CAF50">
          ${otp}
        </div>

        <p style="color:#999;font-size:14px">
          This code expires in <b>${minutes} minutes</b>.
        </p>

        <hr style="margin:25px 0;border:none;border-top:1px solid #eee"/>

        <p style="font-size:12px;color:#aaa">
          If you didn’t request this code, someone may be trying to access your account.
          You can safely ignore this email or click below to secure your account.
        </p>
        
        <a href="${link}" 
          style="display:inline-block;margin-top:10px;
                 padding:10px 18px;
                 background:#ef4444;
                 color:white;
                 text-decoration:none;
                 border-radius:6px;
                 font-size:13px;">
          Block this request
        </a>

      </div>
    </div>
    `;

    /* ---------------- SEND EMAIL ---------------- */
    const result = await sendEmail({
      to: email,
      subject: "Your Verification Code",
      html,
    });

    if (!result.success) {
      throw new Error(result.error);
    }

    return {
      success: true,
      message: "OTP email sent successfully",
      data: result.data,
    };
  } catch (error) {
    console.error("OTP Mail Error:", error);

    return {
      success: false,
      message: "Failed to send OTP email",
      error: error.message,
    };
  }
};

export const sendResetPasswordOtpWithBlockLink = async (
  email,
  otp,
  blockLink,
  minutes = 5,
) => {
  try {
    /* ---------------- VALIDATION ---------------- */
    if (!email || !otp || !blockLink) {
      throw new Error("Missing required parameters");
    }

    /* ---------------- TEMPLATE ---------------- */
    const html = `
    <div style="font-family:Arial,sans-serif;background:#f4f6f8;padding:40px">
      <div style="max-width:500px;margin:auto;background:#fff;padding:30px;border-radius:10px;text-align:center">

        <h2 style="color:#333">Reset Password Verification</h2>

        <p style="color:#666;font-size:15px">
          Use the verification code below to reset your password.
        </p>

        <div style="font-size:32px;font-weight:bold;letter-spacing:8px;
                    margin:25px 0;color:#2563eb">
          ${otp}
        </div>

        <p style="color:#999;font-size:14px">
          This code expires in <b>${minutes} minutes</b>.
        </p>

        <hr style="margin:25px 0;border:none;border-top:1px solid #eee"/>

        <p style="font-size:12px;color:#aaa">
          If you didn’t request a password reset, someone may be trying to access your account.
          You can ignore this email or click below to secure your account.
        </p>

        <a href="${blockLink}" 
           style="display:inline-block;margin-top:10px;
                  padding:10px 18px;
                  background:#ef4444;
                  color:white;
                  text-decoration:none;
                  border-radius:6px;
                  font-size:13px;">
          Block this request
        </a>

      </div>
    </div>
    `;

    /* ---------------- SEND EMAIL ---------------- */
    const result = await sendEmail({
      to: email,
      subject: "Your Password Reset Code",
      html,
    });

    if (!result.success) {
      throw new Error(result.error);
    }

    return {
      success: true,
      message: "Reset OTP email sent successfully",
      data: result.data,
    };
  } catch (error) {
    console.error("Reset OTP Mail Error:", error);

    return {
      success: false,
      message: "Failed to send reset OTP email",
      error: error.message,
    };
  }
};

export const sendPasswordResetSuccessEmail = async (email, loginLink) => {
  try {
    /* ---------------- VALIDATION ---------------- */
    if (!email) {
      throw new Error("Missing required parameters");
    }

    /* ---------------- TEMPLATE ---------------- */
    const html = `
    <div style="font-family:Arial,sans-serif;background:#f4f6f8;padding:40px">
      <div style="max-width:500px;margin:auto;background:#fff;padding:30px;border-radius:10px;text-align:center">

        <h2 style="color:#16a34a">Password Reset Successful</h2>

        <p style="color:#666;font-size:15px">
          Your password has been successfully changed.
        </p>

        ${
          loginLink
            ? `
          <a href="${loginLink}" 
             style="display:inline-block;margin:25px 0;
                    padding:12px 22px;
                    background:#2563eb;
                    color:white;
                    text-decoration:none;
                    border-radius:6px;
                    font-size:15px;
                    font-weight:bold;">
            Login to Account
          </a>
        `
            : ""
        }

        <p style="color:#999;font-size:14px">
          If you made this change, no further action is required.
        </p>

        <hr style="margin:25px 0;border:none;border-top:1px solid #eee"/>

        <p style="font-size:12px;color:#aaa">
          If you did NOT change your password, your account may be compromised.
          Please secure your account immediately or contact support.
        </p>

      </div>
    </div>
    `;

    /* ---------------- SEND EMAIL ---------------- */
    const result = await sendEmail({
      to: email,
      subject: "Your Password Was Changed",
      html,
    });

    if (!result.success) {
      throw new Error(result.error);
    }

    return {
      success: true,
      message: "Password reset confirmation email sent",
      data: result.data,
    };
  } catch (error) {
    console.error("Reset Success Mail Error:", error);

    return {
      success: false,
      message: "Failed to send password reset confirmation email",
      error: error.message,
    };
  }
};

export const sendWelcomeMail = async (userEmail) => {
  const result = await sendEmail({
    to: userEmail,
    subject: "Welcome 🎉",
    html: `
      <h1>Welcome!</h1>
      <p>Your account has been created successfully.</p>
    `,
  });

  if (!result.success) {
    throw new Error(result.error);
  }

  return result.data;
};

export const sendNoCreditsEmail = async (userEmail) => {
  try {
    const response = await resend.emails.send({
      from: "SafeGuard AI <no-reply@yourdomain.com>",
      to: userEmail,
      subject: "Action Required: Your Credits Have Run Out",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
          <h2 style="color: #111;">Your Credits Have Run Out</h2>
          <p>
            Your moderation credits have been fully used.
          </p>
          <p>
            To continue using our AI moderation API, please purchase additional credits.
          </p>
          <p><strong>1 Credit = 1 API Call</strong></p>

          <a 
            href="https://yourdomain.com/billing" 
            style="
              display:inline-block;
              margin-top:20px;
              padding:12px 20px;
              background:black;
              color:white;
              text-decoration:none;
              border-radius:8px;
            "
          >
            Buy Credits
          </a>

          <p style="margin-top:30px; font-size: 12px; color: gray;">
            NoToxic AI Team
          </p>
        </div>
      `,
    });

    return response;
  } catch (error) {
    console.error("Error sending no credits email:", error);
    throw error;
  }
};