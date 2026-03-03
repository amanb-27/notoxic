import ApiKey from "../models/ApiKey.js";
import { hashApiKey } from "../utils/apiKey.js";

export const validateApiKey = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Missing API key" });
    }

    const rawKey = authHeader.split(" ")[1];

    const keyHash = hashApiKey(rawKey);

    const apiKey = await ApiKey.findOne({
      keyHash,
      isActive: true,
    });

    if (!apiKey) {
      return res.status(401).json({ message: "Invalid API key" });
    }

    apiKey.usageCount += 1;
    apiKey.lastUsedAt = new Date();
    await apiKey.save();

    req.apiKey = apiKey;

    next();
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
