import express from "express";
import { registerAccount, loginAccount, getCurrentAccount, logoutAccount, forgotPassword, verifyRecoveryCode, resetPassword } from "../controllers/authController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerAccount);
router.post("/login", loginAccount);

router.get("/me", requireAuth, getCurrentAccount);

router.post("/logout", logoutAccount);

router.post("/forgot-password", forgotPassword);
router.post("/verify-code", verifyRecoveryCode);
router.post("/reset-password", resetPassword);

export default router;