import mongoose from "mongoose";

const creditsPurchaseLogSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      ref: "User",
      required: true,
    },
    email: {
      type: String,
      required: true,
    },

    creditsQuantity: {
      type: Number,
      required: true,
    },

    amount: {
      type: Number,
      required: true,
    },

    currency: {
      type: String,
      enum: ["INR", "USD"],
      required: true,
      uppercase: true,
    },

    status: {
      type: String,
      enum: ["pending", "success", "failed", "refunded", "db_failed"],
      default: "pending",
    },

    paymentProvider: {
      type: String,
      enum: ["razorpay", "stripe", "gumroad", "admin"],
      required: true,
    },

    paymentLink: {
      type: String,
    },

    paymentId: {
      type: String,
      index: true,
    },

    gatewayResponse: {
      type: mongoose.Schema.Types.Mixed, // Raw response object
    },
    
    isDelivered: {
      type: Boolean,
      default: false,
    },

    deliveryDate: {
      type: Date,
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt
  }
);

const CreditsPurchaseLog = mongoose.model(
  "CreditsPurchaseLog",
  creditsPurchaseLogSchema,
);

export default CreditsPurchaseLog;