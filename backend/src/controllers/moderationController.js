import { GoogleGenerativeAI } from "@google/generative-ai";
import User from "../models/userModel.js";
import { sendNoCreditsEmail } from "../utils/sendEmail.js";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({
  model: "gemini-1.5-flash",
  generationConfig: {
    responseMimeType: "application/json",
  },
});

async function moderateText(text) {
  const prompt = `
    You are a strict content moderation system.

    Analyze the following text and return ONLY valid JSON in this format:

    {
      "safe": true/false,
      "categories": {
        "hate": true/false,
        "sexual": true/false,
        "violence": true/false,
        "harassment": true/false
      },
      "reason": "short explanation"
    }

    Text:
    "${text}"
    `;

  const result = await model.generateContent(prompt);
  const response = result.response.text();

  try {
    return JSON.parse(response);
  } catch (err) {
    return {
      safe: false,
      error: "Invalid JSON response from model",
    };
  }
}

export const moderateText = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { text } = req.body;

    // 💰 Check credits available or not
    const user = await User.findById(userId).select("credits email").lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (typeof user.credits !== "number") {
      return res.status(500).json({
        success: false,
        message: "Invalid credits value.",
      });
    }

    if (user.credits <= 0) {

      // send email to buy credits
      await sendNoCreditsEmail(user.email);

      return res.status(403).json({
        success: false,
        message: "No credits available.",
      });
    }

    const result = await moderateText(text);

    // 🔻 Decrement credits
    await User.findByIdAndUpdate(userId, { $inc: { credits: -1 } });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: "Moderation failed" });
  }
};
