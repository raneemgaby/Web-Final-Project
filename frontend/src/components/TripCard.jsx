import { useState } from "react";
import TripDetailsModal from "./TripDetailsModal";
import BookingQRCode from "./BookingQRCode";
import { generateETicket } from "../utils/generateETicket";
import CancelBookingModal from "./CancelBookingModal";
import { canCancelBooking } from "../utils/bookingUtils";
function TripCard({ booking, onCancel }) {
  const flight = booking.flight;
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");
  async function handleDownload() {
  setIsDownloading(true);
  setDownloadError("");

  try {
    await generateETicket(booking);
  } catch (error) {
    console.error("E-ticket download failed:", error);

    setDownloadError(
      "Unable to download the e-ticket. Please try again."
    );
  } finally {
    setIsDownloading(false);
  }
}
  return (
    <article className="trip-card">
      <div className="trip-card-content">
        <div className="trip-header">
          <div>
            <h3>{flight.airline}</h3>
            <p>{flight.flightNumber}</p>
          </div>

          <span className={`trip-status ${booking.status}`}>
            {booking.status}
          </span>
        </div>

        <div className="trip-route">
          <div className="trip-airport">
            <h2>{flight.departure.time}</h2>
            <strong>{flight.departure.airport}</strong>
            <p>{flight.departure.city}</p>
          </div>

          <div className="trip-duration">
            <p>
              {Math.floor(flight.duration / 60)}h{" "}
              {flight.duration % 60}m
            </p>

            <div className="trip-route-line">✈</div>

            <span>
              {flight.stops === 0
                ? "Non-stop"
                : `${flight.stops} stop(s)`}
            </span>
          </div>

          <div className="trip-airport">
            <h2>{flight.arrival.time}</h2>
            <strong>{flight.arrival.airport}</strong>
            <p>{flight.arrival.city}</p>
          </div>
        </div>

        <p className="trip-date">
          {flight.departure.date}
        </p>

        <div className="trip-information">
          <div>
            <span>Passengers</span>
            <p>{booking.passengers.length}</p>
          </div>

          <div>
            <span>Class</span>
            <p>{booking.ticketClass}</p>
          </div>

          <div>
            <span>Seats</span>
            <p>
              {booking.passengers
                .map((passenger) => passenger.seat || "Not assigned")
                .join(", ") || "Not assigned"}
            </p>
          </div>

          <div>
            <span>Baggage</span>
            <p>
              {booking.baggage.checked} kg
              {booking.baggage.extra > 0
                ? ` + ${booking.baggage.extra} kg`
                : ""}
            </p>
          </div>

          <div>
            <span>Meals</span>
            <p>{booking.meal || "Not recorded"}</p>
          </div>

          <div>
            <span>Booking reference</span>
            <p>{booking.bookingReference}</p>
          </div>
        </div>
        {booking.status === "cancelled" && (
          <div className="trip-refund-information">
            Refund amount:{" "}
            {new Intl.NumberFormat("en-US", {
              style: "currency",
              currency: booking.currency
            }).format(booking.refundAmount ?? 0)}
          </div>
        )}

        <div className="trip-actions">
          <button
            type="button"
            className="trip-details-button"
            onClick={() => setIsDetailsOpen(true)}
          >
            View Details
          </button>
          {booking.status !== "cancelled" && (
            <button
              type="button"
              className="trip-download-button"
              onClick={handleDownload}
              disabled={isDownloading}
            >
              {isDownloading
                ? "Downloading..."
                : "Download E-ticket"}
            </button>
          )}
          {canCancelBooking(booking) && (
            <button
              type="button"
              className="trip-cancel-button"
              onClick={() => setIsCancelOpen(true)}
            >
              Cancel Booking
            </button>
          )}
        </div>
        {downloadError && (
          <p className="trip-download-error" role="alert">
            {downloadError}
          </p>
        )}
      </div>

      <BookingQRCode
        bookingReference={booking.bookingReference}
      />

      {isDetailsOpen && (
        <TripDetailsModal
          booking={booking}
          onClose={() => setIsDetailsOpen(false)}
        />
      )}
      {isCancelOpen && (
        <CancelBookingModal
          booking={booking}
          onClose={() => setIsCancelOpen(false)}
          onConfirm={onCancel}
        />
      )}
    </article>
  );
}

export default TripCard;