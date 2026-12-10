import { Link } from "react-router-dom";
import { useState } from "react";
import TripSection from "../components/TripSection";
import mockBookings from "../data/mockBookings";
import { groupBookings,calculateRefund } from "../utils/bookingUtils";
import "../styles/trips.css";
function MyTrips() {
  const [bookings, setBookings] = useState(mockBookings);
  const { upcoming, past, cancelled } =
    groupBookings(bookings);
    
    function handleCancelBooking(bookingId, refundAmount) {
      setBookings((currentBookings) =>
        currentBookings.map((booking) =>
          booking.id === bookingId
            ? {
                ...booking,
                status: "cancelled",
                refundAmount,
                cancelledAt: new Date().toISOString()
              }
            : booking
        )
      );
    }    
  return (
    <main className="trips-page">
      <div className="trips-container">
        <h1>My Trips</h1>

        <p>View and manage your flight bookings.</p>

       <TripSection
        title="Upcoming Trips"
        bookings={upcoming}
        emptyMessage="You have no upcoming trips."
        onCancel={handleCancelBooking}
      />

      <TripSection
        title="Past Trips"
        bookings={past}
        emptyMessage="You have no past trips."
        onCancel={handleCancelBooking}
      />

      <TripSection
        title="Cancelled Trips"
        bookings={cancelled}
        emptyMessage="You have no cancelled trips."
        onCancel={handleCancelBooking}
      />

        <Link to="/results">
          Search Flights
        </Link>
      </div>
    </main>
  );
}

export default MyTrips;