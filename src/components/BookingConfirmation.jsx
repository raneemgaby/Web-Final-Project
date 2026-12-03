import "./BookingConfirmation.css";
import "./payment.css";

export function BookingConfirmation({ passengers = [], booking, paymentResult }) {

    if (!paymentResult || paymentResult.status !== "success") {
        return ( <p>No successful payment found.</p> );
    }

    function formatAmount(amount) {
        return new Intl.NumberFormat("en-US", { style: "currency", currency: paymentResult.currency }).format(amount);
    }

    return (
        <div className="confirmation-page">

            <nav className="payment-navigation">
                <span>Search Results and Filter</span>
                <span>Flight Details & Passenger Info</span>
                <span>Payment</span>
                <span aria-current="step"> Booking Confirmation </span>
                <span>E-Ticket</span>
                <span>My Trips</span>
            </nav>

    <div className="confirmation-container"></div>

            <div className="confirmation-container">
                <h2 className="confirmation-airline"> Cloud Airlines </h2>

                <div className="confirmation-header">
                    <div className="confirmation-check"> ✓ </div>
                    <h1>Booking confirmed!</h1>
                    <p> Your demo payment was successful. </p>
                </div>

                <section className="confirmation-summary">
                    <p>Booking reference</p>
                    <h2>{paymentResult.bookingId}</h2>
                    <hr />
                    <h3>Passengers</h3>
                    {passengers.map((passenger, index)=> ( <p key={passenger.id ?? index}> {passenger.FirstName}{" "} {passenger.lastName} </p> ))}
                    <hr />

                    <div className="confirmation-row">
                        <span>Number of tickets</span>
                        <strong>{passengers.length}</strong>
                    </div>

                    <div className="confirmation-row">
                        <span>Ticket class</span>
                        <strong>{booking.ticketClass}</strong>
                    </div>
                    
                    <div className="confirmation-row">
                        <span>Payment status</span>
                        <strong className="confirmation-success"> Successful </strong>
                    </div>

                    <div className="confirmation-row">
                        <span>Original amount</span>
                        <strong> {formatAmount(paymentResult.originalAmount)} </strong>
                    </div>

                    {paymentResult.discountAmount > 0 && ( <div className="confirmation-row"> <span>Cloud Coins discount</span> <strong className="confirmation-success"> -{formatAmount(paymentResult.discountAmount)} </strong> </div> )}
                    <hr />

                    <div className="confirmation-row confirmation-total">
                        <span>Amount paid</span>
                        <strong> {formatAmount(paymentResult.amount)} </strong>
                    </div>

                    <p className="confirmation-payment-id"> Payment ID: {paymentResult.paymentId} </p>

                </section>

                {paymentResult.updatedCoinBalance !== null && (

                    <section className="confirmation-coins">
                        <h2>Cloud Coins</h2>

                        <div className="confirmation-row">
                            <span>Coins redeemed</span>
                            <strong> {paymentResult.redeemedCoins > 0 ? `-${paymentResult.redeemedCoins}` : "0"} </strong>
                        </div>

                        <div className="confirmation-row">
                            <span>Coins earned</span>
                            <strong className="confirmation-success"> +{paymentResult.earnedCoins} </strong>
                        </div>

                        <hr />

                        <div className="confirmation-row">
                            <span>Current balance</span>
                            <strong className="confirmation-coin-balance"> {paymentResult.updatedCoinBalance} Coins </strong>
                        </div>

                    </section>

                )}
                <p className="confirmation-footer"> Thank you for choosing Cloud Airlines. </p>

            </div>
        </div>
    );
}