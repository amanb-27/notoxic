import crypto from "crypto";

export function generateApiKey() {
  const prefix = "sk_live_";

  const random = crypto.randomBytes(32).toString("hex");

  const fullKey = prefix + random;

  return fullKey;
}

export function hashApiKey(key) {
  return crypto.createHash("sha256").update(key).digest("hex");
}