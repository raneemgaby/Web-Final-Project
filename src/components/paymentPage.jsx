import "./payment.css";
import {calculateTicketTotal,calculateBaggageTotal,calculateBookingTotal,formatPrice,calculateEarnedCoins,calculateCoinDiscount,calculateFinalPayment,REQUIRED_COINS} from "../utils/paymentCalculations.js";
import { useState } from "react";
import { cardNetworks } from "../data/cardNetworks.js";
import {detectCardNetwork,formatCardNumber,formatExpiryDate,formatCVV} from "../utils/cardUtils.js";
import { validatePaymentDetails } from "../utils/paymentValidation.js";
import { submitPayment } from "../services/paymentApi.js";

export function PaymentPage({passengers = [],signedInUser,booking,onBack,onPaymentSuccess,onConfirmationContinue}){

    const [isDiscountApplied, setIsDiscountApplied] = useState(false);
    const [cardDetails, setCardDetails] = useState({cardNumber: "",cardHolderName: "",expiryDate: "",cvv: ""});
    const [touchedFields, setTouchedFields] = useState({});
    const detectedCard = detectCardNetwork(cardDetails.cardNumber);
    const cvvLength = detectedCard?.cvvLength ?? 4;
    const paymentErrors = validatePaymentDetails(cardDetails);
    const isPaymentValid = Object.values(paymentErrors).every(error => error === "");
    const [paymentMethod, setPaymentMethod] = useState("visa");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [paymentError, setPaymentError] = useState("");
    const [paymentResult, setPaymentResult] = useState(null);
    const ticketCount = passengers.length;
    const ticketTotal = calculateTicketTotal(booking.ticketPrice,ticketCount);
    const baggageTotal = calculateBaggageTotal(booking.extraBaggageWeight,booking.baggagePricePerKg);
    const totalPayment = calculateBookingTotal(ticketTotal,baggageTotal);

    const coinBalance = paymentResult?.updatedCoinBalance ?? signedInUser?.coinBalance ?? 0;
    const canApplyDiscount = Boolean(signedInUser) && !paymentResult && coinBalance >= REQUIRED_COINS;
    const discountActive = canApplyDiscount && isDiscountApplied;
    const earnedCoins = signedInUser? calculateEarnedCoins(ticketCount): 0;
    const discountAmount = discountActive? calculateCoinDiscount(totalPayment): 0;
    const finalPayment = calculateFinalPayment(totalPayment,discountAmount);
    const displayedPayment = paymentResult ? paymentResult.amount : finalPayment;
    const displayedDiscount = paymentResult ? paymentResult.discountAmount : discountAmount;
    const remainingCoins = discountActive? coinBalance - REQUIRED_COINS: coinBalance;
    const coinProgress = Math.max(0,Math.min((remainingCoins / REQUIRED_COINS) * 100, 100));

   function handleDiscountToggle() {
        if (!canApplyDiscount || isSubmitting || paymentResult) {
            return;
        }
        setIsDiscountApplied(previous => !previous);
    }

    function handleCardChange(event) {
        const { name, value } = event.target;
        setCardDetails(previous => {
            if (name === "cardNumber") {
                const formattedNumber = formatCardNumber(value);
                const network = detectCardNetwork(formattedNumber);
                const securityCodeLength = network?.cvvLength ?? 4;
                return {...previous,cardNumber: formattedNumber,cvv: formatCVV(previous.cvv,securityCodeLength)};
        }

        if (name === "expiryDate") {
            return {...previous,expiryDate: formatExpiryDate(value)};
        }
        if (name === "cvv") {
            return {...previous,cvv: formatCVV(value, cvvLength)};
        }
        return {...previous,[name]: value};});
    }
    function handleCardBlur(event) {
    const { name }= event.target;
    setTouchedFields(previous=> ({...previous,[name]: true}));
    }
    async function handlePayment() {
        if (!isPaymentValid || isSubmitting || paymentResult) {
            return;
        }
        setIsSubmitting(true);
        setPaymentError("");

        try {
            const paymentData = { bookingId: booking.id, paymentToken: "demo_payment_success", useCoins:discountActive, accountId: signedInUser?.id ?? null };
            const response = await submitPayment(paymentData);
            if (!response.ok) {
                setPaymentError( response.data.message || "Payment failed. Please try again." );
                return;
            }

            setPaymentResult(response.data);
            setIsDiscountApplied(false);
            onPaymentSuccess?.(response.data);
            setCardDetails({ cardNumber: "", cardHolderName: "", expiryDate: "", cvv: "" });
            setTouchedFields({});

        }catch (error) {
            console.error("Payment request error:", error);
            setPaymentError( "Unable to connect to the payment server. Please try again." );
        }finally {
            setIsSubmitting(false);
        }
    }
    return (
        <div className="payment-page">

            <nav className="payment-navigation">

                <span>Search Results and Filter</span>
                <button type="button" onClick={onBack} disabled={isSubmitting || Boolean(paymentResult)} > Flight Details & Passenger Info </button>
                <span aria-current="step">Payment</span>
                <button type="button" onClick={onConfirmationContinue} disabled={paymentResult?.status !== "success"} > Booking Confirmation </button>
                <span>E-Ticket</span>
                <span>My Trips</span>

            </nav>

            <div className="payment-container">
                <div className="payment-header">
                    <h1>Payment</h1>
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

                    {displayedDiscount > 0 && (
                        <div className="payment-summary-row">
                            <span>10% coin discount</span>
                            <strong>-{formatPrice(displayedDiscount, booking.currency)}</strong>
                        </div>
                    )}

                    <div className="payment-summary-row payment-total">
                        <strong>Total</strong>
                        <strong>{formatPrice(displayedPayment, booking.currency)}</strong>
                    </div>

                </section>

                {signedInUser && (
                    <section className="payment-coins">
                        <div className="payment-coins-header">
                            <h2>Your coins</h2>
                            <strong> {discountActive ? `${remainingCoins} coins left · 100 selected` : `${coinBalance} coins`} </strong>
                        </div>

                        <div className="coin-progress" role="progressbar" aria-label="Progress toward coin discount" aria-valuemin={0} aria-valuemax={100} aria-valuenow={coinProgress} >
                            <div className="coin-progress-fill" style={{ width: `${coinProgress}%` }} />
                        </div>

                        {paymentResult ? (
                            <>
                                <p> This booking earned +{paymentResult.earnedCoins} coins. </p>
                                <p> Coins redeemed: {paymentResult.redeemedCoins} </p>
                                <strong> {coinBalance >= REQUIRED_COINS ? "You have enough coins for a discount on your next booking." : `${REQUIRED_COINS - coinBalance} more coins to unlock your next discount`} </strong>
                            </>
                            ) : (
                                <>
                                    <p> Earn 5 coins for every ticket. This booking earns +{earnedCoins} coins after payment. Reach 100 coins to unlock a 10% discount. </p>

                                    <div className="coin-discount-actions">
                                        <strong> {discountActive ? "10% discount applied to this booking" : canApplyDiscount ? "You reached 100 coins — get 10% off this booking" : `${REQUIRED_COINS - coinBalance} more coins to unlock your discount`} </strong>
                                        <button type="button" className={`coin-discount-button ${discountActive ? "discount-applied" : ""}`} disabled={!canApplyDiscount || isSubmitting} aria-pressed={discountActive} onClick={handleDiscountToggle} > {discountActive ? "Applied ✓ Remove" : "Apply 10% discount"} </button>

                                    </div>
                                </>
                            )}

                    </section>
                )}

                <section className="payment-methods">
                    <h2>Payment method</h2>

                    <div className="payment-method-selected">
                        Credit / Debit Card
                    </div>

                    <p>Supported card networks in demo</p>

                    <div className="supported-card-networks">
                        {cardNetworks.map(network=> (
                        <span key={network.id} className={`card-network ${detectedCard?.id === network.id? "active-network": ""}`}> {network.name}</span>
                        ))}

                    </div>
                </section>

                <section className="payment-card-details">
                    <h2>Card details</h2>
                    <p className="payment-test-notice">Demo payment — use test card details only.</p>
                    <fieldset className="payment-card-fieldset" disabled={isSubmitting || Boolean(paymentResult)}>
                        <label>
                            Card number
                            <input type="text" name="cardNumber" inputMode="numeric" placeholder="Enter test card number" value={cardDetails.cardNumber} onChange={handleCardChange} onBlur={handleCardBlur} maxLength={23} autoComplete="off" className={touchedFields.cardNumber && paymentErrors.cardNumber? "payment-invalid-input": ""}/>
                            {detectedCard && (<span className="detected-card-network">{detectedCard.name} detected</span>)}
                            {touchedFields.cardNumber && paymentErrors.cardNumber && (
                            <span className="payment-field-error"> {paymentErrors.cardNumber}</span>)}
                        </label>

                        <label>
                            Name on card
                            <input type="text" name="cardHolderName" placeholder="Enter name on card" value={cardDetails.cardHolderName} onChange={handleCardChange} onBlur={handleCardBlur} autoComplete="off" className={touchedFields.cardHolderName && paymentErrors.cardHolderName? "payment-invalid-input": ""}/>
                            {touchedFields.cardHolderName && paymentErrors.cardHolderName && (<span className="payment-field-error">{paymentErrors.cardHolderName}</span>)}
                        </label>

                        <div className="payment-card-row">
                            <label>
                                Expiry date
                                <input type="text" name="expiryDate" inputMode="numeric" placeholder="MM/YY" value={cardDetails.expiryDate} onChange={handleCardChange} onBlur={handleCardBlur} maxLength={5} autoComplete="off" className={touchedFields.expiryDate && paymentErrors.expiryDate? "payment-invalid-input": ""}/>
                                {touchedFields.expiryDate && paymentErrors.expiryDate && (<span className="payment-field-error">{paymentErrors.expiryDate}</span>)}
                            </label>

                            <label>
                                CVV
                                <input type="password" name="cvv" inputMode="numeric" placeholder={cvvLength === 4? "••••" : "•••"} value={cardDetails.cvv} onChange={handleCardChange} onBlur={handleCardBlur} maxLength={cvvLength} autoComplete="off" className={touchedFields.cvv && paymentErrors.cvv? "payment-invalid-input": ""}/>
                                {detectedCard && (<span className="payment-input-hint">{cvvLength}-digit security code</span>)}
                                {touchedFields.cvv && paymentErrors.cvv && (<span className="payment-field-error">{paymentErrors.cvv}</span>)}
                            </label>
                        </div>
                    </fieldset>
                </section>
                
                {paymentError && (<div className="payment-server-error" role="alert">{paymentError}</div>)}

                <button type="button" className="payment-pay-button" disabled={!isPaymentValid ||isSubmitting ||Boolean(paymentResult)} onClick={handlePayment}> {isSubmitting?"Processing payment...": paymentResult? "Payment completed ✓": `Pay ${formatPrice(finalPayment, booking.currency)}`}</button>
                
                {paymentResult && (
                    <div className="payment-success-message" role="status">
                        <h3>Payment successful!</h3>
                        <p>Your demo payment has been completed.</p>
                        <p><strong>Booking ID: </strong>{paymentResult.bookingId}</p>
                        <p><strong>Payment ID: </strong>{paymentResult.paymentId}</p>
                        <p><strong>Amount paid: </strong>{formatPrice(paymentResult.amount,paymentResult.currency)}</p>
                        {paymentResult.updatedCoinBalance !== null && (
                            <div className="payment-coin-result">
                                <h4>Cloud Coins</h4>
                                <p> Coins redeemed: <strong className="payment-coins-redeemed"> {" "} {paymentResult.redeemedCoins > 0 ? `-${paymentResult.redeemedCoins}` : "0"} </strong> </p>
                                <p> Coins earned: <strong className="payment-coins-earned"> {" "}+{paymentResult.earnedCoins} </strong> </p>
                                <p> Updated balance: <strong className="payment-coins-balance"> {" "}{paymentResult.updatedCoinBalance} Coins </strong> </p>
                            </div>
                        )}
                        <button type="button" className="payment-pay-button" onClick={onConfirmationContinue} > View Booking Confirmation </button>
                    </div>
                )}
            </div>
        </div>
    );
}