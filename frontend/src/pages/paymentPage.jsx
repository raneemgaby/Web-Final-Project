import "./payment.css";
import { calculateTicketTotal, calculateBaggageTotal, calculateSeatTotal, calculateMealTotal, calculateBookingTotal, formatPrice, calculateEarnedCoins, calculateCoinDiscount, calculateFinalPayment, REQUIRED_COINS } from "../utils/paymentCalculations.js";
import { cardNetworks } from "../data/cardNetworks.js";
import {detectCardNetwork,formatCardNumber,formatExpiryDate,formatCVV} from "../utils/cardUtils.js";
import { validatePaymentDetails } from "../utils/paymentValidation.js";
import { submitPayment } from "../services/paymentApi.js";
import { BookingLayout } from "../layouts/BookingLayout.jsx";
import { CloudCoinsSummary } from "../components/CloudCoinsSummary.jsx";
import { SummaryRow } from "../components/SummaryRow.jsx";
import { CardDetailsForm } from "../components/CardDetailsForm.jsx";
import { useState, useRef } from "react";

export function PaymentPage({passengers = [],signedInUser,booking,onBack,onPaymentSuccess,onConfirmationContinue}){

    const paymentRequestId = useRef(null);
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

    const ticketTotal = calculateTicketTotal( booking.ticketPrice, ticketCount );
    const baggageTotal = calculateBaggageTotal( booking.extraBaggage ?? booking.extraBaggageWeight ?? 0, booking.baggagePricePerKg ?? 3 );
    const seatTotal = calculateSeatTotal( booking.selectedSeats ?? [] );
    const mealTotal = calculateMealTotal( booking.selectedMeals ?? [] );
    const totalPayment = calculateBookingTotal( ticketTotal, baggageTotal, seatTotal, mealTotal );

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
            if (!paymentRequestId.current) {
                paymentRequestId.current = crypto.randomUUID();
            }

            const response = await submitPayment({ requestId: paymentRequestId.current, flightId: Number(booking.flightId), ticketClass: booking.ticketClass.toLowerCase(), passengers, selectedSeats: booking.selectedSeats, selectedMeals: booking.selectedMeals, extraBaggage: booking.extraBaggage, paymentToken: "demo_payment_success", useCoins: discountActive });
            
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
        <BookingLayout activePage="payment" signedInUser={signedInUser} onBack={onBack} onConfirmationContinue={onConfirmationContinue} isSubmitting={isSubmitting} isPaymentCompleted={Boolean(paymentResult)} className="payment-page" >
                <div className="payment-container">
                    <div className="payment-header">
                        <h1>Payment</h1>
                </div>

            <section className="payment-summary">
                <SummaryRow className="payment-summary-row" label={`${booking.ticketClass} tickets × ${ticketCount}`} value={formatPrice( paymentResult?.ticketTotal ?? ticketTotal, booking.currency )} />
                {booking.extraBaggageWeight > 0 && ( <SummaryRow className="payment-summary-row" label={`Extra baggage +${booking.extraBaggageWeight} kg`} value={formatPrice( paymentResult?.baggageTotal ?? baggageTotal, booking.currency )} /> )}
                <SummaryRow className="payment-summary-row" label="Seat selection" value={formatPrice( paymentResult?.seatTotal ?? seatTotal, booking.currency )} />
                <SummaryRow className="payment-summary-row" label="Selected meals" value={formatPrice( paymentResult?.mealTotal ?? mealTotal, booking.currency )} />
                {displayedDiscount > 0 && ( <SummaryRow className="payment-summary-row" label="10% coin discount" value={`-${formatPrice( displayedDiscount, booking.currency )}`} /> )}
                <SummaryRow className="payment-summary-row payment-total" label="Total" value={formatPrice( displayedPayment, booking.currency )} boldLabel={true} />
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
                <CardDetailsForm cardDetails={cardDetails} touchedFields={touchedFields} paymentErrors={paymentErrors} detectedCard={detectedCard} cvvLength={cvvLength} isSubmitting={isSubmitting} paymentResult={paymentResult} handleCardChange={handleCardChange} handleCardBlur={handleCardBlur} />
                {paymentError && (<div className="payment-server-error" role="alert">{paymentError}</div>)}

                <button type="button" className="payment-pay-button" disabled={!isPaymentValid ||isSubmitting ||Boolean(paymentResult)} onClick={handlePayment}> {isSubmitting?"Processing payment...": paymentResult? "Payment completed ✓": `Pay ${formatPrice(finalPayment, booking.currency)}`}</button>
                
                {paymentResult && (
                    <div className="payment-success-message" role="status">
                        <h3>Payment successful!</h3>
                        <p>Your demo payment has been completed.</p>
                        <p><strong>Booking ID: </strong>{paymentResult.bookingId}</p>
                        <p><strong>Payment ID: </strong>{paymentResult.paymentId}</p>
                        <p><strong>Amount paid: </strong>{formatPrice(paymentResult.amount,paymentResult.currency)}</p>
                        <CloudCoinsSummary paymentResult={paymentResult} />
                        <button type="button" className="payment-pay-button" onClick={onConfirmationContinue} > View Booking Confirmation </button>
                    </div>
                )}
            </div>
        </BookingLayout>
    );
}