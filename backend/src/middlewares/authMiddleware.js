import User from "../models/userModel.js";
import jwt from "jsonwebtoken";

export const authMiddleware = async (req, res, next) => {
   try {
     const authHeader = req.headers.authorization?.trim();

     // ✅ Step 1: Validate header
     if (!authHeader || !authHeader.startsWith("Bearer ")) {
       return res.status(401).json({
         success: false,
         message: "Authorization token missing or malformed.",
       });
     }

     // ✅ Step 2: Extract token
     const token = authHeader.split(" ")[1];
     if (!token) {
       return res.status(401).json({
         success: false,
         message: "Token not provided.",
       });
     }

     // ✅ Step 3: Verify token
     let decoded;
     try {
       decoded = jwt.verify(token, process.env.JWT_SECRET);
     } catch (err) {
       console.error("JWT verification error:", err.message);
       return res.status(403).json({
         success: false,
         message:
           err.name === "TokenExpiredError"
             ? "Session expired. Please log in again."
             : "Invalid token.",
       });
     }

     // ✅ Step 4: Find user in DB
     const user = await User.findById(decoded.userId);
     if (!user) {
       return res.status(404).json({
         success: false,
         message: "User not found. Please sign up again.",
       });
     }

     // ✅ Step 5: Check if account verified
     if (user.status !== "VERIFIED") {
       return res.status(403).json({
         success: false,
         message:
           "Account not verified. Please verify your account before continuing.",
       });
     }

     // ✅ Step 6: Attach user info to request
     req.user = {
       userId: user._id,
       email: user.email,
       verified: user.status === "VERIFIED",
     };

     next();
   } catch (error) {
     console.error("Protect middleware error:", error);

     return res.status(500).json({
       success: false,
       message: "Authentication failed.",
       ...(process.env.NODE_ENV === "development" && {
         error: error.message,
       }),
     });
   }
};
