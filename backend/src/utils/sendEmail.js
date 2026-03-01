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

export const sendProposeEmail = async (toEmail) => {
  try {
    /* ---------------- VALIDATION ---------------- */
    if (!toEmail) {
      throw new Error("Recipient email is required");
    }

    /* ---------------- TEMPLATE ---------------- */
    const html = `
    <div style="font-family:Arial,sans-serif;background:#f4f6f8;padding:40px">
      <div style="max-width:520px;margin:auto;background:#fff;padding:30px;border-radius:10px;text-align:center">

        <h2 style="color:#ec4899">💌 Someone Proposed You Secretly!</h2>

        <p style="color:#555;font-size:16px;margin-top:10px">
          Someone has secretly proposed to you on <b>Shylovr.com</b> 😍
        </p>

        <p style="color:#666;font-size:15px">
          They also sent you a hint so you can guess who it is.
        </p>

        <a href="https://shylovr.com"
           style="display:inline-block;margin:25px 0;
                  padding:12px 22px;
                  background:#ec4899;
                  color:white;
                  text-decoration:none;
                  border-radius:6px;
                  font-size:15px;
                  font-weight:bold;">
          View Hint
        </a>

        <hr style="margin:15px 0;border:none;border-top:1px solid #eee"/>
        
        <p style="font-size:12px;color:#aaa">
          This notification was sent through Shylovr’s secure platform.
          We only send emails triggered by real user actions — never spam.
          Visit Shylovr to see what’s waiting for you.
        </p>

      </div>
    </div>
    `;

    /* ---------------- SEND EMAIL ---------------- */
    const result = await sendEmail({
      to: toEmail,
      subject: "Someone Proposed You Secretly on ShyLovr.com💖",
      html,
    });

    if (!result.success) {
      throw new Error(result.error);
    }

    return {
      success: true,
      message: "Proposal email sent successfully",
      data: result.data,
    };
  } catch (error) {
    console.error("Propose Mail Error:", error);

    return {
      success: false,
      message: "Failed to send proposal email",
      error: error.message,
    };
  }
};

export const sendBreakupEmail = async (toEmail, fromEmail) => {
  try {
    /* ---------------- VALIDATION ---------------- */
    if (!toEmail || !fromEmail) {
      throw new Error("Missing required parameters");
    }

    /* ---------------- TEMPLATE ---------------- */
    const html = `
    <div style="font-family:Arial,sans-serif;background:#f4f6f8;padding:40px">
      <div style="max-width:520px;margin:auto;background:#fff;padding:30px;border-radius:12px;text-align:center">

        <div style="font-size:40px">💔</div>

        <h2 style="color:#111;margin-bottom:10px">
          It's Time to Move On
        </h2>

        <p style="color:#555;font-size:16px">
          Someone who was connected with you on <b>Shylovr</b> has decided to end the connection.
        </p>

        <div style="background:#f9fafb;border-radius:8px;padding:15px;margin:20px 0;font-size:14px;color:#444">
          <b>From:</b> ${fromEmail}
        </div>

        <p style="color:#666;font-size:15px">
          Don’t worry — sometimes things just don’t work out.
          But who knows? Someone better might be waiting 😉
        </p>

        <a href="https://shylovr.com"
           style="display:inline-block;margin:25px 0;
                  padding:13px 24px;
                  background:#6366f1;
                  color:white;
                  text-decoration:none;
                  border-radius:999px;
                  font-size:15px;
                  font-weight:bold;">
          Explore Shylovr
        </a>

        <hr style="margin:28px 0;border:none;border-top:1px solid #eee"/>

        <p style="font-size:12px;color:#aaa">
          This email was sent because of an interaction on Shylovr.
          We never send spam and your email is never shared.
        </p>

      </div>
    </div>
    `;

    /* ---------------- SEND EMAIL ---------------- */
    const result = await sendEmail({
      to: toEmail,
      subject: "Update About Your Connection 💔",
      html,
    });

    if (!result.success) {
      throw new Error(result.error);
    }

    return {
      success: true,
      message: "Breakup email sent successfully",
      data: result.data,
    };
  } catch (error) {
    console.error("Breakup Mail Error:", error);

    return {
      success: false,
      message: "Failed to send breakup email",
      error: error.message,
    };
  }
};

export const sendMutualProposeEmail = async (toEmail, crushName, crushEmail) => {
  try {
    /* ---------------- VALIDATION ---------------- */
    if (!toEmail || !crushName) {
      throw new Error("Missing required parameters");
    }

    /* ---------------- TEMPLATE ---------------- */
    const html = `
    <div style="font-family:Arial,sans-serif;background:#f4f6f8;padding:40px">
      <div style="max-width:520px;margin:auto;background:#fff;padding:30px;border-radius:12px;text-align:center">

        <div style="font-size:42px">🎉💖</div>

        <h2 style="color:#111;margin-bottom:10px">
          It's a Match!
        </h2>

        <p style="color:#555;font-size:16px">
          Congratulations! Your crush <b>${crushName}</b>(${crushEmail}) secretly proposed you too 😍
        </p>

        <p style="color:#666;font-size:15px;margin-top:12px">
          Not only that — they also sent you a heartfelt message.
        </p>

        <a href="https://shylovr.com"
           style="display:inline-block;margin:26px 0;
                  padding:14px 26px;
                  background:linear-gradient(90deg,#ec4899,#f43f5e);
                  color:white;
                  text-decoration:none;
                  border-radius:999px;
                  font-size:16px;
                  font-weight:bold;
                  box-shadow:0 6px 18px rgba(236,72,153,0.35);">
          View Message →
        </a>

        <p style="font-size:14px;color:#888">
          This could be the beginning of something special ✨
        </p>

        <hr style="margin:28px 0;border:none;border-top:1px solid #eee"/>

        <p style="font-size:12px;color:#aaa">
          This notification was sent because of a real interaction on Shylovr.
          We respect your privacy and never send spam emails.
        </p>

      </div>
    </div>
    `;

    /* ---------------- SEND EMAIL ---------------- */
    const result = await sendEmail({
      to: toEmail,
      subject: `🎉 It's a Match with ${crushName}!`,
      html,
    });

    if (!result.success) {
      throw new Error(result.error);
    }

    return {
      success: true,
      message: "Mutual proposal email sent successfully",
      data: result.data,
    };
  } catch (error) {
    console.error("Mutual Proposal Mail Error:", error);

    return {
      success: false,
      message: "Failed to send mutual proposal email",
      error: error.message,
    };
  }
};