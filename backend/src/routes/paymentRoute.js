import express from "express";
import { handlerGumroadWebhook } from "../controllers/paymentController.js";


const router = express.Router();

router.post(
  "/webhook/gumroad",
  express.urlencoded({ extended: true }), // ✅ FIXED: correct parser
  handlerGumroadWebhook,
);

export default router;