import express from "express";
import { authMiddleware as authenticateUser } from "../middlewares/authMiddleware.js";
import {
  createApiKey,
  listApiKeys,
  revokeApiKey,
  toggleApiKeyStatus,
  totalUsages,
} from "../controllers/apiKeyController.js";

const router = express.Router();

router.use(authenticateUser);

router.post("/", createApiKey);
router.get("/", listApiKeys);
router.get("/usage", totalUsages);
router.delete("/:id", revokeApiKey);
router.patch("/:id/status", toggleApiKeyStatus);

export default router;
