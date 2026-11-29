import "./Payment.css";

export function PaymentPage({passengers = [],signedInUser,onBack}) {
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
                    <h2>Booking Summary</h2>
                    <p>Number of tickets: {passengers.length}</p>
                </section>

                {signedInUser && (<section className="payment-coins"> <h2>Your coins</h2></section>)}

                <section className="payment-card-details">
                    <h2>Card details</h2>
                    <label>
                        Card number
                        <input type="text" inputMode="numeric" placeholder="Test card number"/>
                    </label>
                </section>

                <button type="button" onClick={onBack}>
                    Back to Passenger Information
                </button>

            </div>
        </div>
    );
}