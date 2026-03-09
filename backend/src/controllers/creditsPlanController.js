import CreditPlan from "../models/creditsPlanModel.js";
import CreditsPurchaseLog from "../models/creditsPurchaseLogModel.js";
import User from "../models/userModel.js";

// Admin only
export const handlerCreateCreditPlan = async (req, res) => {
  try {
    const {
      title,
      description,
      credits,
      price,
      originalPrice,
      currency,
      paymentLink = null, // allow null/undefined
      isPopular,
    } = req.body;

    // Basic validation
    if (
      !title ||
      credits === undefined ||
      price === undefined ||
      originalPrice === undefined ||
      !currency
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields.",
      });
    }

    if (typeof credits !== "number" || credits < 1) {
      return res.status(400).json({
        success: false,
        message: "Credits must be a positive number.",
      });
    }

    if (typeof price !== "number" || price < 0) {
      return res.status(400).json({
        success: false,
        message: "Price must be a non-negative number.",
      });
    }

    if (typeof originalPrice !== "number" || originalPrice < 0) {
      return res.status(400).json({
        success: false,
        message: "Original price must be a non-negative number.",
      });
    }

    if (!["INR", "USD"].includes(currency)) {
      return res.status(400).json({
        success: false,
        message: "Currency must be either 'INR' or 'USD'.",
      });
    }

    const loveCredit = new CreditPlan({
      title,
      description,
      credits,
      price,
      originalPrice,
      currency,
      paymentLink, // could be null
      isPopular: Boolean(isPopular),
    });

    await loveCredit.save();

    return res.status(201).json({
      success: true,
      message: "Successfully Created!",
      data: loveCredit,
    });
  } catch (error) {
    console.error("Error creating love credit:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// Admin only
export const handlerUpdateCreditPlan = async (req, res) => {
  try {
    const { id } = req.params;
    let updates = { ...req.body };

    // Validate ID format
    if (!id || id.length !== 24) {
      return res.status(400).json({
        success: false,
        message: "Invalid or missing LoveCredit ID.",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "credits",
      "price",
      "originalPrice",
      "currency",
      "paymentLink",
      "isPopular",
      "isActive",
    ];

    const invalidFields = Object.keys(updates).filter(
      (key) => !allowedFields.includes(key),
    );

    if (invalidFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Invalid fields: ${invalidFields.join(", ")}`,
      });
    }

    // Parse & validate numerical fields
    if (updates.credits !== undefined) {
      updates.credits = parseInt(updates.credits);
      if (isNaN(updates.credits) || updates.credits < 1) {
        return res.status(400).json({
          success: false,
          message: "Credits must be a positive number.",
        });
      }
    }

    if (updates.price !== undefined) {
      updates.price = parseFloat(updates.price);
      if (isNaN(updates.price) || updates.price < 0) {
        return res.status(400).json({
          success: false,
          message: "Price must be a non-negative number.",
        });
      }
    }

    if (updates.originalPrice !== undefined) {
      updates.originalPrice = parseFloat(updates.originalPrice);
      if (isNaN(updates.originalPrice) || updates.originalPrice < 0) {
        return res.status(400).json({
          success: false,
          message: "Original price must be a non-negative number.",
        });
      }
    }

    if (updates.currency && !["INR", "USD"].includes(updates.currency)) {
      return res.status(400).json({
        success: false,
        message: "Currency must be either 'INR' or 'USD'.",
      });
    }

    const updated = await CreditPlan.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "LoveCredit not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Successfully Updated!",
      data: updated,
    });
  } catch (error) {
    console.error("Error updating love credit:", error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

export const handlerGetAllCreditPlans = async (req, res) => {
  try {
    const result = await CreditPlan.find({ isActive: true })
      .select("-__v")
      .lean();
    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    console.error("Error getting all love credit:", error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Admin only
export const handlerGetAllCreditPlansAdmin = async (req, res) => {
  try {
    const result = await CreditPlan.find({}).select("-__v").lean();
    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    console.error("Error getting all love credit:", error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Admin only
export const handlerSendCreditsToUsers = async (req, res) => {
  try {
    const email = req.params.email;
    const quantity = parseInt(req.body.quantity);
    const amount = parseInt(req.body.amount);
    const transactionId = req.body.transactionId;

    // 1. Input validation
    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required in the URL parameter.",
      });
    }

    if (!quantity || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid quantity. Must be a positive number.",
      });
    }

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid amount. Must be a positive number.",
      });
    }

    if (!transactionId) {
      return res.status(400).json({
        success: false,
        message: "Transaction ID is required.",
      });
    }

    // 2. Find the user by username
    const user = await User.findOne({
      email: email?.trim().toLowerCase(),
      status: "VERIFIED",
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found for the given username.",
      });
    }

    // 3. Create a purchase record
    const purchase = await Purchase.create({
      userId: user._id,
      email: email?.trim().toLowerCase(),
      creditsQuantity: quantity,
      amount,
      currency: "INR",
      status: "success",
      paymentProvider: "admin",
      paymentId: transactionId,
      isDelivered: false,
    });

    // 4. Add credits to user
    user.credits = (user.credits || 0) + quantity;
    await user.save();

    // 5. Mark the purchase as delivered
    await CreditsPurchaseLog.findByIdAndUpdate(purchase._id, {
      isDelivered: true,
      deliveryDate: new Date(),
    });

    // 6. Success response
    return res.status(200).json({
      success: true,
      message: "Credits successfully added.",
      data: {
        email: email?.trim().toLowerCase(),
        creditsAdded: quantity,
        newCreditBalance: user.credits,
        transactionId,
      },
    });
  } catch (error) {
    console.error("Error in handlerGiveCreditsToUsers:", error);

    return res.status(500).json({
      success: false,
      message: "Error in handlerGiveCreditsToUsers",
      ...(process.env.NODE_ENV === "development" && {
        error: {
          code: 500,
          details: error.message,
        },
      }),
    });
  }
};
