import "./Flights.css";

function Flights({ bookings = [] }) {

    function formatDate(date) {
        if (!date) {
            return "Unavailable";
        }

        return date.split("-").reverse().join("/");
    }

    return (
        <section className="flights-card">

            <h2>My Flights</h2>

            {bookings.length === 0 ? (

                <p className="no-flights">
                    You do not have any booked flights yet.
                </p>

            ) : (

                bookings.map(booking => (

                    <article
                        className="booked-flight"
                        key={booking.id}
                    >

                        <div className="booked-flight-header">

                            <h3>{booking.flightNumber}</h3>

                            <span>{booking.status}</span>

                        </div>

                        <div className="booked-flight-route">

                            <strong>{booking.from}</strong>

                            <span>✈</span>

                            <strong>{booking.to}</strong>

                        </div>

                        <div className="booked-flight-information">

                            <p>
                                <strong>Date:</strong>{" "}
                                {formatDate(booking.date)}
                            </p>

                            <p>
                                <strong>Ticket class:</strong>{" "}
                                {booking.ticketClass}
                            </p>

                            <p>
                                <strong>Seats:</strong>{" "}
                                {booking.seats?.length
                                    ? booking.seats.join(", ")
                                    : "Not assigned"}
                            </p>

                        </div>

                    </article>

                ))

            )}

        </section>
    );
}

export default Flights;