import express from "express";
import {processPayment} from "../controllers/paymentController.js";
import { optionalAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", optionalAuth, processPayment);

export default router;
//The route receives the POST request and passes it to the payment controller.