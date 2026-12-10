import { Link } from "react-router-dom";
import TripCard from "../components/TripCard";
import mockBookings from "../data/mockBookings";

function MyTrips() {
  return (
    <main className="trips-page">
      <div className="trips-container">
        <h1>My Trips</h1>

        <p>View and manage your flight bookings.</p>

       <section className="trips-list">
        <h2>All Trips</h2>

        {mockBookings.map((booking) => (
          <TripCard
            key={booking.id}
            booking={booking}
          />
        ))}
      </section>

        <Link to="/results">
          Search Flights
        </Link>
      </div>
    </main>
  );
}

export default MyTrips;