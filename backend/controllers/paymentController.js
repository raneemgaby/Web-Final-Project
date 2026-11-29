import { randomUUID } from "node:crypto";
import {mockBookings,demoPaymentTokens} from "../data/mockPaymentData.js";
import {validatePaymentRequest} from "../validators/paymentValidation.js";

export function processPayment(req, res) {

    const errors = validatePaymentRequest(req.body);

    if (Object.keys(errors).length > 0) {
        return res.status(400).json({message: "Payment validation failed",errors});
    }

    const {bookingId,paymentToken,useCoins} = req.body;

    const booking = mockBookings.find(booking=> booking.id === bookingId);

    if (useCoins) {
        return res.status(403).json({message: "Coin redemption requires account verification"});
    }

    const ticketTotal= booking.ticketPrice * booking.ticketCount;
    const baggageTotal= booking.extraBaggageWeight * booking.baggagePricePerKg;
    const totalPayment= ticketTotal+baggageTotal;

    if (paymentToken === demoPaymentTokens.declined) {
        return res.status(402).json({message: "Payment declined. Please try again.",status: "failed"});
    }

    const paymentId = randomUUID();

    return res.status(200).json({message: "Demo payment successful",status: "success",paymentId,bookingId,amount: totalPayment,currency: booking.currency});
}