import CreditPlan from "../models/creditsPlanModel.js";
import CreditsPurchaseLog from "../models/creditsPurchaseLogModel.js";
import User from "../models/userModel.js";

// Gumroad
export const handlerGumroadWebhook = async (req, res) => {
  // 1. Extract webhook payload from Gumroad
  const data = req.body;
  console.log("Gumroad sale received:", data);

  try {
    // 2. Destructure necessary fields from the webhook data
    console.log(data?.custom_fields?.["Shylovr Email"]);
    const email = data?.email;
    const paymentLink = data?.product_permalink;
    const amount = Number(data?.price) / 100; // Convert from cents to dollars/rupees
    const currency = data?.currency?.toUpperCase();
    const paymentId = data?.purchaser_id;

    // 3. Validate required fields are present
    if (!email || !paymentLink || !amount || !currency || !paymentId) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields from Gumroad webhook.",
      });
    }

    // 4. Find the user by username
    const user = await User.findOne({ email , status: "VERIFIED"});
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found for given username.",
      });
    }

    // 5. Find the LoveCredit plan using the product permalink
    const creditPlan = await CreditPlan.findOne({ paymentLink }).lean();
    if (!creditPlan) {
      return res.status(404).json({
        success: false,
        message: "Credit Plan not found for the given payment link.",
      });
    }

    // 6. Create a purchase record in the database
    const purchase = await CreditsPurchaseLog.create({
      userId: user._id,
      email: email,
      creditsQuantity: creditPlan.credits,
      amount,
      currency,
      status: "success", // Mark as successful payment
      paymentProvider: "gumroad",
      paymentLink,
      paymentId,
      gatewayResponse: data, // Store full Gumroad response for reference
    });

    // 7. Add purchased credits to user's proposalCredits
    user.credits = (user.credits || 0) + creditPlan.credits;
    await user.save();

    // 8. Mark the purchase as delivered with delivery date
    await CreditsPurchaseLog.findByIdAndUpdate(purchase._id, {
      isDelivered: true,
      deliveryDate: new Date(),
    });

    // 9. Acknowledge the webhook with HTTP 200 so Gumroad knows it was received
    return res.sendStatus(200);
  } catch (error) {
    // 10. Log and respond with a 500 error if anything goes wrong
    console.error("Gumroad webhook processing error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error processing Gumroad webhook.",
    });
  }
};
