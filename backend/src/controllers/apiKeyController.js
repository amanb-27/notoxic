import ApiKey from "../models/apikeyModel.js";
import { generateApiKey, hashApiKey } from "../utils/apiKey.js";

/**
 * @description Creates a new API key for the authenticated user.
 *
 * 🔐 Security Notes:
 * - Generates a cryptographically secure random API key.
 * - Stores only the hashed version of the key in the database.
 * - Returns the raw API key only once in the response.
 * - The raw key is NEVER stored and cannot be retrieved again.
 *
 * @route   POST /api/keys
 * @access  Private (Authenticated User)
 *
 * @param {Object} req - Express request object
 * @param {Object} req.user - Authenticated user object (from auth middleware)
 * @param {string} req.user.id - ID of the authenticated user
 * @param {Object} req.body
 * @param {string} [req.body.name] - Optional custom name for the API key
 *
 * @param {Object} res - Express response object
 *
 * @returns {201} JSON response with:
 *  - message: Success message
 *  - apiKey: Raw API key (shown only once)
 *
 * @returns {500} JSON response if server error occurs
 */
export const createApiKey = async (req, res) => {
  try {
    const rawKey = generateApiKey();

    const keyHash = hashApiKey(rawKey);

    const apiKey = await ApiKey.create({
      userId: req.user.userId,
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

/**
 * Revoke (disable) an API key
 * Route: DELETE /api/keys/:id
 */
export const revokeApiKey = async (req, res) => {
  try {
    const { id } = req.params;

    const apiKey = await ApiKey.findOneAndUpdate(
      {
        _id: id,
        user: req.user.userId, // Ensure ownership
      },
      {
        isActive: false,
      },
      {
        returnDocument: "after",
      },
    );

    if (!apiKey) {
      return res.status(404).json({
        message: "API key not found",
      });
    }

    return res.status(200).json({
      message: "API key revoked successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to revoke API key",
    });
  }
};

/**
 * Update API key active status
 * Route: PATCH /api/keys/:id/status
 */
export const toggleApiKeyStatus = async (req, res) => {
  try {
    const { id } = req.params;

    // First find the key (and verify ownership)
    const apiKey = await ApiKey.findOne({
      _id: id,
      user: req.user.userId,
    });

    if (!apiKey) {
      return res.status(404).json({
        message: "API key not found",
      });
    }

    // Toggle status
    apiKey.isActive = !apiKey.isActive;

    await apiKey.save();

    return res.status(200).json({
      message: `API key ${
        apiKey.isActive ? "activated" : "deactivated"
      } successfully`,
      apiKey: {
        id: apiKey._id,
        isActive: apiKey.isActive,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update API key status",
    });
  }
};

/**
 * GET all api keys
 * Route: GET /api/keys
 */
export const listApiKeys = async (req, res) => {
  try {
    const userId = req.user.userId;
    const keys = await ApiKey.find({ userId: userId }).select(
      "name prefix isActive usageCount createdAt",
    );

    return res.status(200).json({
      apiKeys: keys,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

/**
 * Update API key active status
 * Route: PATCH /api/keys/:id/status
 * Body: { isActive: true/false }
 */
export const updateApiKeyStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        message: "isActive must be true or false",
      });
    }

    const apiKey = await ApiKey.findOneAndUpdate(
      {
        _id: id,
        user: req.user.userId,
      },
      {
        isActive,
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!apiKey) {
      return res.status(404).json({
        message: "API key not found",
      });
    }

    return res.status(200).json({
      message: `API key ${isActive ? "activated" : "deactivated"} successfully`,
      apiKey: {
        id: apiKey._id,
        isActive: apiKey.isActive,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update API key status",
    });
  }
};

/**
 * @description Get total API usage for authenticated user
 * @route GET /api/keys/usage
 * @access Private
 */
export const totalUsages = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await ApiKey.aggregate([
      {
        $match: { user: userId },
      },
      {
        $group: {
          _id: null,
          totalUsage: { $sum: "$usageCount" },
          totalKeys: { $sum: 1 },
          activeKeys: {
            $sum: {
              $cond: [{ $eq: ["$isActive", true] }, 1, 0],
            },
          },
        },
      },
    ]);

    const data = result[0] || {
      totalUsage: 0,
      totalKeys: 0,
      activeKeys: 0,
    };

    return res.status(200).json({
      totalUsage: data.totalUsage,
      totalKeys: data.totalKeys,
      activeKeys: data.activeKeys,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch usage statistics",
    });
  }
};