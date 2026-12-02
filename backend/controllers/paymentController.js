import { randomUUID } from "node:crypto";
import {mockBookings,demoPaymentTokens} from "../data/mockPaymentData.js";
import {findAccountById} from "../data/mockAccounts.js";
import {validatePaymentRequest} from "../validators/paymentValidation.js";
import {canRedeemCoins,calculateCoinDiscount,calculateEarnedCoins,calculateRedeemedCoins,calculateUpdatedCoinBalance} from "../services/coinService.js";
import { findPaymentByBookingId, saveCompletedPayment } from "../data/paymentStore.js";

export function processPayment(req, res) {
    const errors = validatePaymentRequest(req.body);

    if (Object.keys(errors).length > 0) {
        return res.status(400).json({message: "Payment validation failed",errors});
    }

    const {bookingId,paymentToken,useCoins,accountId}= req.body;
    const existingPayment = findPaymentByBookingId(bookingId);

    if (existingPayment) {
    return res.status(409).json({ message: "This booking has already been paid.", status: "failed" });
    }

    const booking = mockBookings.find(booking=> booking.id === bookingId);
    const account = accountId? findAccountById(accountId): null;
    if (useCoins && (!account || !canRedeemCoins(account.coinBalance))) {
        return res.status(403).json({message: "Insufficient coins to redeem the discount"});
    }

    const ticketTotal= booking.ticketPrice * booking.ticketCount;
    const baggageTotal=booking.extraBaggageWeight *booking.baggagePricePerKg;
    const totalPayment= ticketTotal + baggageTotal;
    const discountAmount = calculateCoinDiscount(totalPayment,useCoins);
    const finalPayment = Math.round((totalPayment - discountAmount) * 100) / 100;

    if (paymentToken === demoPaymentTokens.declined) {
        return res.status(402).json({message: "Payment declined. Please try again.",status: "failed"});
    }

    const paymentId = randomUUID();
    let earnedCoins = 0;
    let redeemedCoins = 0;
    let updatedCoinBalance = null;

    if (account) {
        earnedCoins = calculateEarnedCoins(booking.ticketCount);
        redeemedCoins = calculateRedeemedCoins(useCoins);
        updatedCoinBalance = calculateUpdatedCoinBalance(account.coinBalance,redeemedCoins,earnedCoins);
        account.coinBalance = updatedCoinBalance;
    }

    const completedPayment = { message: "Demo payment successful", status: "success", paymentId, bookingId, originalAmount: totalPayment, discountAmount, amount: finalPayment, currency: booking.currency, earnedCoins, redeemedCoins, updatedCoinBalance };
    saveCompletedPayment(completedPayment);
    return res.status(200).json(completedPayment);
}