import mongoose from "mongoose";

const apikeySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: true,
      unique: true,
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


const ApiKey = mongoose.model("ApiKey", apikeySchema);

export default ApiKey;