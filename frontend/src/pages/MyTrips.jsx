import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import TripSection from "../components/TripSection";
import { groupBookings } from "../utils/bookingUtils";
import { getBookings, cancelBooking } from "../api/bookings";
import "../styles/trips.css";
function MyTrips() {
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
    useEffect(() => {
    const controller = new AbortController();

    async function loadBookings() {
      setIsLoading(true);
      setError("");

      try {
        const data = await getBookings(controller.signal);

        if (!controller.signal.aborted) {
          setBookings(data);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadBookings();

    return () => controller.abort();
  }, [reloadKey]);
  const { upcoming, past, cancelled } =
    groupBookings(bookings);

  async function handleCancelBooking(bookingId) {
    const updatedBooking = await cancelBooking(bookingId);

    setBookings((previousBookings) =>
      previousBookings.map((booking) =>
        booking.id === bookingId
          ? { ...booking, ...updatedBooking }
          : booking
      )
    );
  }
  return (
    <main className="trips-page">
      <div className="trips-container">
        <h1>My Trips</h1>

        <p>View and manage your flight bookings.</p>

        {isLoading ? (
          <div
            className="trips-loading"
            role="status"
            aria-live="polite"
          >
            <div
              className="trips-spinner"
              aria-hidden="true"
            />

            <p>Loading your bookings...</p>
          </div>
        ) : error ? (
          <div className="trips-error" role="alert">
            <h3>Unable to load your bookings</h3>

            <p>{error}</p>

            <button
              type="button"
              className="trips-retry-button"
              onClick={() =>
                setReloadKey((previous) => previous + 1)
              }
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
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
          </>
        )}

        <Link to="/results">
          Search Flights
        </Link>
      </div>
    </main>
  );
}

export default MyTrips;