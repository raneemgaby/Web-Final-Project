import { Link } from "react-router-dom";

function MyTrips() {
  return (
    <main className="trips-page">
      <div className="trips-container">
        <h1>My Trips</h1>

        <p>View and manage your flight bookings.</p>

        <section className="upcoming-trips">
          <h2>Upcoming Trips</h2>
          <p>No upcoming trips.</p>
        </section>

        <section className="past-trips">
          <h2>Past Trips</h2>
          <p>No past trips.</p>
        </section>

        <section className="cancelled-trips">
          <h2>Cancelled Trips</h2>
          <p>No cancelled trips.</p>
        </section>

        <Link to="/results">
          Search Flights
        </Link>
      </div>
    </main>
  );
}

export default MyTrips;