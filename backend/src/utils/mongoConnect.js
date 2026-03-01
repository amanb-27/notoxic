import mongoose from "mongoose";

export const connectToMongodb = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is not defined in environment variables");
    }

    // Prevent multiple connections in dev / hot reload
    if (mongoose.connection.readyState === 1) {
      console.log("MongoDB already connected");
      return;
    }

    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      autoIndex: false, // better performance in production
    });

    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error("MongoDB connection failed ❌");
    console.error(error.message);

    // Exit app if DB connection fails (recommended)
    process.exit(1);
  }
};
