import mongoose from "mongoose";

const apiKeySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },

    keyHash: {
      type: String,
      required: true,
      unique: true,
    },

    prefix: {
      type: String, // store first 8 chars for display
      required: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    usageCount: {
      type: Number,
      default: 0,
    },

    lastUsedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

apiKeySchema.index({ userId: 1, name: 1 }, { unique: true });

const ApiKey = mongoose.model("ApiKey", apiKeySchema);

export default ApiKey;