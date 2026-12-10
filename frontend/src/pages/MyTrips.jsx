import { Link } from "react-router-dom";
import TripSection from "../components/TripSection";
import mockBookings from "../data/mockBookings";
import { groupBookings } from "../utils/bookingUtils";
import "../styles/trips.css";
function MyTrips() {
  const { upcoming, past, cancelled } =
  groupBookings(mockBookings);
  return (
    <main className="trips-page">
      <div className="trips-container">
        <h1>My Trips</h1>

        <p>View and manage your flight bookings.</p>

       <TripSection
        title="Upcoming Trips"
        bookings={upcoming}
        emptyMessage="You have no upcoming trips."
      />

      <TripSection
        title="Past Trips"
        bookings={past}
        emptyMessage="You have no past trips."
      />

      <TripSection
        title="Cancelled Trips"
        bookings={cancelled}
        emptyMessage="You have no cancelled trips."
      />

        <Link to="/results">
          Search Flights
        </Link>
      </div>
    </main>
  );
}

export default MyTrips;