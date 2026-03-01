import mongoose, { Schema } from "mongoose";

const userSchema = new Schema(
  {
    name: { 
      type: String, 
      trim: true 
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, trim: true },
    status: {
      type: String,
      enum: ["PENDING_VERIFICATION", "VERIFIED", "BLOCKED"],
      default: "PENDING_VERIFICATION",
    },
    gender: {
      type: String,
      enum: ["MALE", "FEMALE"],
    },
    credits: {
      type: Number,
      default: 2,
      min: 0,
    },
  },
  {
    timestamps: true,
    versionKey: false, // optional: remove __v
  },
);

const User = mongoose.model("User", userSchema);

export default User;
