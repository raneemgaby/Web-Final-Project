import express from "express";
import { registerAccount, loginAccount, getCurrentAccount, logoutAccount } from "../controllers/authController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerAccount);
router.post("/login", loginAccount);

router.get("/me", requireAuth, getCurrentAccount);

router.post("/logout", logoutAccount);

export default router;