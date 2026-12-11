import "./BookingConfirmation.css";
import { Link } from "react-router-dom";
import { BookingLayout } from "../layouts/BookingLayout.jsx";
import { CloudCoinsSummary } from "../components/CloudCoinsSummary.jsx";
import { SummaryRow } from "../components/SummaryRow.jsx";

export function BookingConfirmation({ passengers = [], booking, paymentResult, signedInUser }) {

    if (!paymentResult || paymentResult.status !== "success") {
        return <p>No successful payment found.</p>;
    }

    function formatAmount(amount) {
        return new Intl.NumberFormat("en-US", { style: "currency", currency: paymentResult.currency }).format(amount);
    }

    return (
        <BookingLayout activePage="booking-confirmation" isPaymentCompleted={true} signedInUser={signedInUser} className="confirmation-page" >
            <div className="confirmation-container">
                <h2 className="confirmation-airline"> Cloud Airlines </h2>

                <div className="confirmation-header">
                    <div className="confirmation-check">✓</div>
                    <h1>Booking confirmed!</h1>
                    <p>Your demo payment was successful.</p>
                </div>

                <section className="confirmation-summary">
                    <p>Booking reference</p>
                    <h2>{paymentResult.bookingReference}</h2>
                    <hr />
                    <h3>Passengers</h3>
                    {passengers.map((passenger, index) => ( <p key={passenger.id ?? index}> {passenger.FirstName}{" "}{passenger.lastName} </p> ))}
                    <hr/>
                    <SummaryRow className="confirmation-row" label="Number of tickets" value={passengers.length} />
                    <SummaryRow className="confirmation-row" label="Ticket class" value={booking.ticketClass} />
                    <SummaryRow className="confirmation-row" label="Payment status" value="Successful" valueClassName="confirmation-success" />
                    <SummaryRow className="confirmation-row" label="Original amount" value={formatAmount(paymentResult.originalAmount)} />
                    {paymentResult.discountAmount > 0 && ( <SummaryRow className="confirmation-row" label="Cloud Coins discount" value={`-${formatAmount(paymentResult.discountAmount)}`} valueClassName="confirmation-success" /> )}
                    <hr/>
                    <SummaryRow className="confirmation-row confirmation-total" label="Amount paid" value={formatAmount(paymentResult.amount)} />
                    <p className="confirmation-payment-id"> Payment ID: {paymentResult.paymentId} </p>
                </section>

                <CloudCoinsSummary paymentResult={paymentResult} />
                <div className="confirmation-actions">
                    <Link
                        className="confirmation-action"
                        to={`/ticket/${encodeURIComponent(paymentResult.bookingReference)}`}
                    >
                        View Digital Ticket
                    </Link>

                    {signedInUser && (
                        <Link
                        className="confirmation-action"
                        to="/trips"
                        >
                        View My Trips
                        </Link>
                    )}

                    <Link
                        className="confirmation-action secondary-action"
                        to="/"
                    >
                        Back to Home
                    </Link>
                    </div>
                <p className="confirmation-footer"> Thank you for choosing Cloud Airlines. </p>
            </div>
        </BookingLayout>
    );
}