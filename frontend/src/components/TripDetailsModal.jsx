import { useEffect, useRef } from "react";

function TripDetailsModal({ booking, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    dialogRef.current.showModal();
  }, []);

  const flight = booking.flight;

 const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: booking.currency
});

const formattedPrice = currencyFormatter.format(booking.totalPrice);

function formatExtraPrice(price) {
  return Number(price) > 0
    ? currencyFormatter.format(Number(price))
    : "No charge recorded";
}

  return (
    <dialog
      ref={dialogRef}
      className="trip-details-modal"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      aria-labelledby="trip-details-title"
    >
      <div className="trip-modal-header">
        <div>
          <h2 id="trip-details-title">Booking Details</h2>
          <p>{booking.bookingReference}</p>
        </div>

        <button
          type="button"
          className="trip-modal-close"
          onClick={onClose}
          aria-label="Close booking details"
        >
          ×
        </button>
      </div>

      <section className="trip-modal-section">
        <h3>Flight Information</h3>

        <div className="trip-modal-grid">
          <div>
            <span>Airline</span>
            <p>{flight.airline}</p>
          </div>

          <div>
            <span>Flight number</span>
            <p>{flight.flightNumber}</p>
          </div>

          <div>
            <span>Departure</span>
            <p>
              {flight.departure.city}
              {" "}({flight.departure.airport})
            </p>
            <p>
              {flight.departure.date}
              {" · "}{flight.departure.time}
            </p>
          </div>

          <div>
            <span>Arrival</span>
            <p>
              {flight.arrival.city}
              {" "}({flight.arrival.airport})
            </p>
            <p>
              {flight.arrival.date}
              {" · "}{flight.arrival.time}
            </p>
          </div>

          <div>
            <span>Ticket class</span>
            <p>{booking.ticketClass}</p>
          </div>

          <div>
            <span>Booking status</span>
            <p className="trip-detail-status">
              {booking.status}
            </p>
          </div>
        </div>
      </section>

      <section className="trip-modal-section">
        <h3>Passengers ({booking.passengers.length})</h3>

        {booking.passengers.map((passenger, index) => (
          <div
            key={passenger.id}
            className="trip-passenger-row"
          >
            <div>
              <span>Passenger {index + 1}</span>
              <p>
                {passenger.firstName} {passenger.lastName}
              </p>

              <span>Selected meal</span>
              <p>{passenger.mealPreference || "Not recorded"}</p>

              <span>Meal price</span>
              <p>{formatExtraPrice(passenger.mealPrice)}</p>
            </div>

            <div>
              <span>Seat</span>
              <p>{passenger.seat || "Not assigned"}</p>

              <span>Seat price</span>
              <p>{formatExtraPrice(passenger.seatPrice)}</p>

              <span>Extra baggage</span>
              <p>{passenger.extraBaggageWeight ?? 0} kg</p>
            </div>
          </div>
        ))}
      </section>

      <section className="trip-modal-section">
        <h3>Baggage and Services</h3>

        <div className="trip-modal-grid">
          <div>
            <span>Cabin baggage</span>
            <p>{booking.baggage.cabin} kg</p>
          </div>

          <div>
            <span>Checked baggage</span>
            <p>{booking.baggage.checked} kg</p>
          </div>

          <div>
            <span>Extra baggage</span>
            <p>{booking.baggage.extra} kg</p>
          </div>

          <div>
            <span>Meal</span>
            <p>{booking.meal}</p>
          </div>
        </div>
      </section>

      <section className="trip-modal-section">
        <h3>Payment Information</h3>

        <div className="trip-modal-grid">
          <div>
            <span>Total paid</span>
            <p className="trip-total-price">
              {formattedPrice}
            </p>
          </div>

          <div>
            <span>Refund policy</span>
            <p>
              Full refund for eligible cancellations
            </p>
          </div>
        </div>
      </section>

      <button
        type="button"
        className="trip-modal-done"
        onClick={onClose}
      >
        Close
      </button>
    </dialog>
  );
}

export default TripDetailsModal;