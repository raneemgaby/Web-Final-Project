import { NavLink } from "react-router-dom";
import "./Navbar.css";

function Navbar({
    signedInUser,
    canViewFlightDetails = false,
    isPaymentCompleted = false
}) {
    return (
        <header className="cloud-navbar">

            <div className="navbar-top">

                {signedInUser ? (
                    <NavLink
                        to="/account"
                        className="navbar-sign-in"
                    >
                        {signedInUser.firstName} {signedInUser.lastName}
                    </NavLink>
                ) : (
                    <NavLink
                        to="/login"
                        className="navbar-sign-in"
                    >
                        Sign-in
                    </NavLink>
                )}

            </div>

            <nav className="navbar-navigation">

                <NavLink to="/search-results">
                    Search Results and Filter
                </NavLink>

                {canViewFlightDetails ? (
                    <NavLink to="/flight-details">
                        Flight Details & Passenger Info
                    </NavLink>
                ) : (
                    <span className="navbar-disabled">
                        Flight Details & Passenger Info
                    </span>
                )}

                {isPaymentCompleted ? (
                    <NavLink to="/booking-confirmation">
                        Booking Confirmation / E-Ticket
                    </NavLink>
                ) : (
                    <span className="navbar-disabled">
                        Booking Confirmation / E-Ticket
                    </span>
                )}

                <NavLink to={signedInUser ? "/flights" : "/login"}>
                    My Trips
                </NavLink>

            </nav>

        </header>
    );
}

export default Navbar;