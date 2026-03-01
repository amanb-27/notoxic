import rateLimit from "express-rate-limit";

function createRateLimiter({ windowMs, max, message }) {
  return rateLimit({
    windowMs, // Time window for rate limiting (e.g. 5 minutes)
    max, // Max number of requests allowed in that window
    message, // Message sent when limit is exceeded
    standardHeaders: true, // Send modern RFC-compliant headers
    legacyHeaders: false, // Don't send old-style headers
  });
}

export default createRateLimiter;

// --------------------- //

// Create a limiter

const limiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 100 requests per `windowMs`
  message: '⚠️ Too many requests, please try again later.',
  headers: true, // Include rate limit info in headers
});

// --------------------- //