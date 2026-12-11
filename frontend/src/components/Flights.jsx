import { Link } from "react-router-dom";
import "./Flights.css";

function Flights() {
  return (
    <section className="account-flights">
      <h2>My Flights</h2>

      <p>
        View and manage your flight bookings, check your
        booking details and access your digital tickets.
      </p>

      <Link to="/trips" className="account-flights-button">
        View My Trips
      </Link>
    </section>
  );
}

export default Flights;