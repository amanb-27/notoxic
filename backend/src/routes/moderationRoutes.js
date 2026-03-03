import express from "express";
import { moderateText } from "../controllers/moderationController";

const router = express.Router();

router.post("/moderate/text", moderateText);

export default router;