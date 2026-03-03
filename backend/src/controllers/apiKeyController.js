import ApiKey from "../models/ApiKey.js";
import { generateApiKey, hashApiKey } from "../utils/apiKey.js";

export const createApiKey = async (req, res) => {
  try {
    const rawKey = generateApiKey();

    const keyHash = hashApiKey(rawKey);

    const apiKey = await ApiKey.create({
      user: req.user.id,
      name: req.body.name || "Default Key",
      keyHash,
      prefix: rawKey.substring(0, 12),
    });

    res.status(201).json({
      message: "API key created successfully",
      apiKey: rawKey, // Only time you send raw key
    });
  } catch (error) {
    res.status(500).json({
      message: "Error creating API key",
    });
  }
};
