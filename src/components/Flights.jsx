import "./Flights.css";

const flight = [
    {
        id: 1,
        from: "IST",
        to: "LHR",
        flightNumber: "TK 1981",
        date: "Sat, Dec 5",
        ticketClass: "VIP",
        seats: ["4C", "4D", "4E"],
        passengers: 3
    },
    {
        id: 2,
        from: "LHR",
        to: "IST",
        flightNumber: "TK 1982",
        date: "Sat, Dec 12",
        ticketClass: "VIP",
        seats: ["3A", "3B", "3C"],
        passengers: 3
    }
];

function Flights() {
    if (flight.length === 0) {
        return (
            <section className="current-tickets">
                <h2>Current Tickets</h2>

                <p className="no-tickets">
                    You do not have any booked flights yet.
                </p>
            </section>
        );
    }

    return (
        <section className="current-tickets">
            <h2>Current Tickets</h2>

            {flight.map(booking => (
                <div className="current-ticket-card"
                     key={booking.id}>

                    <div className="current-ticket-header">
                        <h3>
                            {booking.from} → {booking.to}
                        </h3>

                        <span>{booking.flightNumber}</span>
                    </div>

                    <p>{booking.date}</p>

                    <p>
                        {booking.ticketClass} · Seats{" "}
                        {booking.seats.join(", ")} ·{" "}
                        {booking.passengers} {booking.passengers === 1 ? "passenger" : "passengers"}
                    </p>

                </div>
            ))}
        </section>
    );
}

export default Flights;