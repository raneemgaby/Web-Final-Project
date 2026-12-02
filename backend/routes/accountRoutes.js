import express from "express";
import { getAccount } from "../controllers/accountController.js";

const router = express.Router();

router.get("/:accountId", getAccount);

export default router;