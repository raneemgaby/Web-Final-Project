import "./payment.css";
import {calculateTicketTotal,calculateBaggageTotal,calculateBookingTotal,formatPrice,calculateEarnedCoins,calculateCoinDiscount,calculateFinalPayment,REQUIRED_COINS} from "../utils/paymentCalculations.js";
import { useState } from "react";

export function PaymentPage({passengers = [],signedInUser,booking,onBack}){

    const [isDiscountApplied, setIsDiscountApplied] = useState(false);
    const ticketCount = passengers.length;
    const ticketTotal = calculateTicketTotal(booking.ticketPrice,ticketCount);
    const baggageTotal = calculateBaggageTotal(booking.extraBaggageWeight,booking.baggagePricePerKg);
    const totalPayment = calculateBookingTotal(ticketTotal,baggageTotal);

    const coinBalance = signedInUser?.coins ?? 0;
    const canApplyDiscount =Boolean(signedInUser) && coinBalance >= REQUIRED_COINS;
    const discountActive = canApplyDiscount && isDiscountApplied;
    const earnedCoins = signedInUser? calculateEarnedCoins(ticketCount): 0;
    const discountAmount = discountActive? calculateCoinDiscount(totalPayment): 0;
    const finalPayment = calculateFinalPayment(totalPayment,discountAmount);
    const remainingCoins = discountActive? coinBalance - REQUIRED_COINS: coinBalance;
    const coinProgress = Math.max(0,Math.min((remainingCoins / REQUIRED_COINS) * 100, 100));

    function handleDiscountToggle() {
        if (!canApplyDiscount) {
            return;
        }
        setIsDiscountApplied(previous => !previous);
    }

    return (
        <div className="payment-page">

            <nav className="payment-navigation">

                <span>Search Results and Filter</span>

                <button type="button" onClick={onBack}>Flight Details & Passenger Info</button>

                <span aria-current="step">Payment</span>

                <span>Booking Confirmation/E-Ticket</span>

                <span>My Trips</span>

            </nav>

            <div className="payment-container">
                <div className="payment-header">
                    <h1>Payment</h1>
                    <button type="button" onClick={onBack} aria-label="Return to passenger information">×</button>
                </div>

                <section className="payment-summary">
                    <div className="payment-summary-row">
                        <span>{booking.ticketClass} tickets × {ticketCount}</span>
                        <strong>{formatPrice(ticketTotal, booking.currency)}</strong>
                    </div>
                    {booking.extraBaggageWeight > 0 && (
                        <div className="payment-summary-row">
                            <span>Extra baggage +{booking.extraBaggageWeight} kg</span>
                            <strong>{formatPrice(baggageTotal, booking.currency)}</strong>
                        </div>
                    )}

                    {discountActive && (
                        <div className="payment-summary-row">
                            <span>10% coin discount</span>
                            <strong>-{formatPrice(discountAmount, booking.currency)}</strong>
                        </div>
                    )}

                    <div className="payment-summary-row payment-total">
                        <strong>Total</strong>
                        <strong>{formatPrice(finalPayment, booking.currency)}</strong>
                    </div>

                </section>

                {signedInUser && (
                    <section className="payment-coins">
                        <div className="payment-coins-header">
                            <h2>Your coins</h2>
                            <strong>{discountActive? `${remainingCoins} coins left · 100 selected`: `${coinBalance} coins`}</strong>
                        </div>

                        <div className="coin-progress" role="progressbar" aria-label="Progress toward coin discount" aria-valuemin={0} aria-valuemax={100} aria-valuenow={coinProgress}>
                            <div className="coin-progress-fill" style={{ width: `${coinProgress}%` }}/>
                        </div>

                        <p>Earn 5 coins for every ticket. This booking earns +{earnedCoins} coins after payment. Reach 100 coins to unlock a 10% discount.</p>

                        <div className="coin-discount-actions">
                            <strong>{discountActive? "10% discount applied to this booking": canApplyDiscount? "You reached 100 coins — get 10% off this booking": `${REQUIRED_COINS - coinBalance} more coins to unlock your discount`}</strong>
                            <button type="button" className={`coin-discount-button ${ discountActive ? "discount-applied" : "" }`}disabled={!canApplyDiscount} aria-pressed={discountActive} onClick={handleDiscountToggle}>
                                {discountActive? "Applied ✓ Remove": "Apply 10% discount"}
                            </button>
                        </div>

                    </section>
                )}

                <section className="payment-card-details">
                    <h2>Card details</h2>
                    <label>
                        Card number
                        <input type="text" inputMode="numeric" placeholder="Test card number"/>
                    </label>
                </section>

                <button type="button" className="payment-pay-button" disabled>
                    Pay {formatPrice(finalPayment, booking.currency)}
                </button>

                <button type="button" onClick={onBack}> Back to Passenger Information</button>

            </div>
        </div>
    );
}