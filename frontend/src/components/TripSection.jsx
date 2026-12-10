import TripCard from "./TripCard";

function TripSection({ title, bookings, emptyMessage }) {
  return (
    <section className="trip-section">
      <div className="trip-section-header">
        <h2>{title}</h2>

        <span className="trip-count">
          {bookings.length}
        </span>
      </div>
      {bookings.length === 0 ? (
        <p className="trips-empty">
          {emptyMessage}
        </p>
      ) : (
        <div className="trips-list">
          {bookings.map((booking) => (
            <TripCard
              key={booking.id}
              booking={booking}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default TripSection;