import express from "express";
import { getAccount } from "../controllers/accountController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/:accountId", requireAuth, getAccount);

export default router;