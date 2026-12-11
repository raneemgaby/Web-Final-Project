import "./CardDetailsForm.css";
export function CardDetailsForm({ cardDetails, touchedFields, paymentErrors, detectedCard, cvvLength, isSubmitting, paymentResult, handleCardChange, handleCardBlur }) {
    return (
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
    );
}