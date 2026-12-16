import { useState } from "react";
import { Link } from "react-router-dom";
import "./BookingConfirmation.css";
import { BookingLayout } from "../layouts/BookingLayout.jsx";
import { CloudCoinsSummary } from "../components/CloudCoinsSummary.jsx";
import { SummaryRow } from "../components/SummaryRow.jsx";
import { generateETicket } from "../utils/generateETicket.js";

export function BookingConfirmation({ passengers = [], booking, paymentResult, signedInUser }) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");

  if (!paymentResult || paymentResult.status !== "success") {
    return <p>No successful payment found.</p>;
  }

  function formatAmount(amount) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: paymentResult.currency }).format(amount);
  }

  async function handleDownloadTicket() {
    if (isDownloading) {
      return;
    }

    setIsDownloading(true);
    setDownloadError("");

    try {
      const flight = booking.flight;
      const ticket = flight?.classes?.[booking.selectedClass];

      if (!flight || !ticket) {
        throw new Error("Flight information is unavailable.");
      }

      const ticketBooking = {
        bookingReference: paymentResult.bookingReference,
        flight,
        ticketClass: booking.ticketClass,
        status: "confirmed",
        currency: paymentResult.currency,
        totalPrice: paymentResult.amount,

        passengers: passengers.map((passenger, index) => ({
          firstName: passenger.FirstName,
          lastName: passenger.lastName,
          seat: booking.selectedSeats[index]
        })),

        baggage: { cabin: ticket.cabinBaggage, checked: ticket.checkedBaggage, extra: booking.extraBaggageWeight },

        meal: booking.selectedMeals.join(", "),

        cancellationProtection: Boolean(
          booking.cancellationProtection
        )
      };

      await generateETicket(ticketBooking);
    } catch (error) {
      console.error("Ticket download failed:", error);

      setDownloadError(
        "Unable to download your ticket. Please try again."
      );
    } finally {
      setIsDownloading(false);
    }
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
          {passengers.map((passenger, index) => ( <p key={passenger.id ?? index}> {passenger.FirstName} {passenger.lastName} </p> ))}
          <hr />
          <SummaryRow className="confirmation-row" label="Number of tickets" value={passengers.length} />
          <SummaryRow className="confirmation-row" label="Ticket class" value={booking.ticketClass} />
          <SummaryRow className="confirmation-row" label="Payment status" value="Successful" valueClassName="confirmation-success" />
          <SummaryRow className="confirmation-row" label="Ticket price" value={formatAmount(paymentResult.ticketTotal)} />
          <SummaryRow className="confirmation-row" label="Extra baggage" value={formatAmount(paymentResult.baggageTotal)} />
          <SummaryRow className="confirmation-row" label="Seat selection" value={formatAmount(paymentResult.seatTotal)} />
          <SummaryRow className="confirmation-row" label="Selected meals" value={formatAmount(paymentResult.mealTotal)} />
          <SummaryRow className="confirmation-row" label="Original amount" value={formatAmount(paymentResult.originalAmount)} />
          {paymentResult.discountAmount > 0 && ( <SummaryRow className="confirmation-row" label="Cloud Coins discount" value={`-${formatAmount( paymentResult.discountAmount )}`} valueClassName="confirmation-success" /> )}
          <hr />
          <SummaryRow className="confirmation-row confirmation-total" label="Amount paid" value={formatAmount(paymentResult.amount)} />
          <p className="confirmation-payment-id"> Payment ID: {paymentResult.paymentId} </p>
        </section>

        {signedInUser && ( <CloudCoinsSummary paymentResult={paymentResult} /> )}

        <div className="confirmation-actions">
          {signedInUser ? (
            <Link className="confirmation-action" to="/trips" >
              View My Trips
            </Link>
          ) : (
            <>
              <p className="confirmation-guest-notice"> Please download and save your ticket before leaving this page. </p>
              <button type="button" className="confirmation-action" onClick={handleDownloadTicket} disabled={isDownloading} >
                {isDownloading ? "Downloading..." : "Download Ticket"}
              </button>

              {downloadError && ( <p className="confirmation-download-error" role="alert" > {downloadError} </p> )}
            </>
          )}

          <Link className="confirmation-action secondary-action" to="/" > Back to Home </Link>
        </div>
        <p className="confirmation-footer"> Thank you for choosing Cloud Airlines. </p>
      </div>
    </BookingLayout>
  );
}