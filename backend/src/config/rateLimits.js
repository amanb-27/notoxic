import createRateLimiter from "../utils/rateLimiter.js";

const loginLimiter = createRateLimiter({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 5,
  message: { message: "🚫 Too many login attempts. Try again in 5 minutes." },
});

const signupLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: { message: "🚫 Too many signup attempts. Try later." },
});

const forgetPasswordLimiter = createRateLimiter({
  windowMs: 12 * 60 * 60 * 1000, // 15 minutes
  max: 5,
  message: { message: "🚫 Too many password reset attempts. Try 12 hours later." },
});

const generalApiLimiter = createRateLimiter({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 50,
  message: { message: "⚠️ Too many requests. Please slow down." },
});

export {
  loginLimiter,
  signupLimiter,
  generalApiLimiter,
  forgetPasswordLimiter
};
