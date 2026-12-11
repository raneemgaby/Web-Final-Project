import { randomUUID } from "node:crypto";
import { validatePaymentRequest } from "../validators/paymentValidation.js";
import { canRedeemCoins, calculateCoinDiscount, calculateEarnedCoins, calculateRedeemedCoins } from "../services/coinService.js";
import { findPaymentByBookingId, saveCompletedPayment } from "../data/paymentStore.js";
import { updateAccountCoins } from "../data/accountRepository.js";

const processingBookings = new Set();

export async function processPayment(req, res, next) {
  const errors = validatePaymentRequest(req.body);

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ message: "Payment validation failed", errors });
  }

  const { bookingId, paymentToken, useCoins } = req.body;

  if ( findPaymentByBookingId(bookingId) || processingBookings.has(bookingId) ) {
    return res.status(409).json({ message: "This booking has already been paid or is being processed.", status: "failed" });
  }

  processingBookings.add(bookingId);

    try {
   // TODO: Retrieve and authorize the booking from PostgreSQL.
    const booking = null;

    if (!booking) {
        return res.status(503).json({ message: "Booking payment integration is not available yet.", status: "failed" });
    }
    const account = req.account;

    if ( useCoins && (!account || !canRedeemCoins(account.coinBalance)) ) {
      return res.status(403).json({ message: "Insufficient coins to redeem the discount" });
    }

    const ticketTotal = booking.ticketPrice * booking.ticketCount;
    const baggageTotal = booking.extraBaggageWeight * booking.baggagePricePerKg;
    const totalPayment = ticketTotal + baggageTotal;
    const discountAmount = calculateCoinDiscount( totalPayment, useCoins );
    const finalPayment = Math.round( (totalPayment - discountAmount) * 100 ) / 100;

    if (paymentToken !== "demo_payment_success") {
      return res.status(402).json({ message: "Payment declined. Please try again.", status: "failed" });
    }

    const paymentId = randomUUID();
    let earnedCoins = 0;
    let redeemedCoins = 0;
    let updatedCoinBalance = null;

    if (account) {
      earnedCoins = calculateEarnedCoins( booking.ticketCount );
      redeemedCoins = calculateRedeemedCoins(useCoins);
      updatedCoinBalance = await updateAccountCoins( account.id, redeemedCoins, earnedCoins );

      if (updatedCoinBalance === null) {
        return res.status(403).json({ message: "Unable to update the account coin balance.", status: "failed" });
      }
    }

    const completedPayment = {
      message: "Demo payment successful",
      status: "success",
      paymentId,
      bookingId,
      originalAmount: totalPayment,
      discountAmount,
      amount: finalPayment,
      currency: booking.currency,
      earnedCoins,
      redeemedCoins,
      updatedCoinBalance
    };
    saveCompletedPayment(completedPayment);
    return res.status(200).json(completedPayment);
  } catch (error) {
        next(error);
  } finally {
        processingBookings.delete(bookingId);
  }
}