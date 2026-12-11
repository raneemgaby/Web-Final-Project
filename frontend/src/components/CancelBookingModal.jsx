import { useEffect, useRef, useState } from "react";
import { calculateRefund } from "../utils/bookingUtils";
function CancelBookingModal({ booking, onConfirm, onClose }) {
  const dialogRef = useRef(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [error, setError] = useState("");
  const refundAmount = calculateRefund(booking);

  const formattedRefund = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: booking.currency
  }).format(refundAmount);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, []);

  async function handleConfirm() {
    if (isCancelling) return;

    setIsCancelling(true);
    setError("");

    try {
      await onConfirm(booking.id);
      onClose();
    } catch (error) {
      setError(error.message);
    } finally {
      setIsCancelling(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="trip-details-modal cancel-booking-modal"
      onCancel={(event) => {
        event.preventDefault();

        if (!isCancelling) {
          onClose();
        }
      }}
      aria-labelledby="cancel-booking-title"
    >
      <div className="trip-modal-header">
        <div>
          <h2 id="cancel-booking-title">Cancel Booking?</h2>
          <p>Booking reference: {booking.bookingReference}</p>
        </div>

        <button
          type="button"
          className="trip-modal-close"
          onClick={onClose}
          disabled={isCancelling}
          aria-label="Close cancellation window"
        >
          ×
        </button>
      </div>

      <div className="cancel-warning">
        <strong>Are you sure you want to cancel this flight?</strong>
        <p>
          This action will change your booking status to cancelled.
        </p>
      </div>

      <section className="trip-modal-section">
        <h3>Flight Information</h3>

        <div className="trip-modal-grid">
          <div>
            <span>Airline</span>
            <p>{booking.flight.airline}</p>
          </div>

          <div>
            <span>Flight number</span>
            <p>{booking.flight.flightNumber}</p>
          </div>

          <div>
            <span>Departure</span>
            <p>{booking.flight.departure.airport}</p>
          </div>

          <div>
            <span>Arrival</span>
            <p>{booking.flight.arrival.airport}</p>
          </div>
        </div>
      </section>

      <section className="trip-modal-section">
        <h3>Refund Information</h3>

        <div className="trip-modal-grid">
          <div>
            <span>Original payment</span>
            <p>
              {new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: booking.currency
              }).format(booking.totalPrice)}
            </p>
          </div>

          <div>
            <span>Cancellation protection</span>
            <p>
              {booking.cancellationProtection
                ? "Included"
                : "Not included"}
            </p>
          </div>
        </div>

        <div className="cancel-refund-result">
          <span>Estimated refund</span>

          <strong>{formattedRefund}</strong>

          <p>
            {booking.cancellationProtection
              ? "80% of the booking price under our demonstration refund policy."
              : "No refund under our demonstration policy because cancellation protection was not purchased."}
          </p>
        </div>
      </section>
      {error && (
        <p className="cancel-request-error" role="alert">
          {error}
        </p>
      )}

      <div className="cancel-modal-actions">
        <button
          type="button"
          className="cancel-keep-button"
          onClick={onClose}
          disabled={isCancelling}
        >
          Keep Booking
        </button>

        <button
          type="button"
          className="cancel-confirm-button"
          onClick={handleConfirm}
          disabled={isCancelling}
        >
          {isCancelling
            ? "Cancelling..."
            : "Confirm Cancellation"}
        </button>
      </div>
    </dialog>
  );
}

export default CancelBookingModal;