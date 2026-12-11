import { useState } from "react";
import { NavLink } from "react-router-dom";
import "./Navbar.css";

function Navbar({ signedInUser }) {

  const [showError, setShowError] = useState(false);

  function handleMyTrips(event) {
    if (!signedInUser) {
      event.preventDefault();
      setShowError(true);
    } else {
      setShowError(false);
    }
  }

  return (
    <header className="cloud-navbar">

      <div className="navbar-top">

        <NavLink
          to="/"
          className="navbar-logo"
          onClick={() => setShowError(false)}
        >
          <span aria-hidden="true">✈</span>
          Cloud Airlines
        </NavLink>

        {signedInUser ? (
          <NavLink
            to="/account"
            className="navbar-sign-in"
            onClick={() => setShowError(false)}
          >
            {signedInUser.firstName} {signedInUser.lastName}
          </NavLink>
        ) : (
          <NavLink
            to="/login"
            className="navbar-sign-in"
            onClick={() => setShowError(false)}
          >
            Sign-in
          </NavLink>
        )}

      </div>

      <nav
        className="navbar-navigation"
        aria-label="Main navigation"
      >

        <NavLink
          to="/"
          end
          onClick={() => setShowError(false)}
        >
          Home
        </NavLink>

        <NavLink
          to="/tracking"
          onClick={() => setShowError(false)}
        >
          Flight Tracking
        </NavLink>

        <NavLink
          to="/flights"
          onClick={handleMyTrips}
        >
          My Trips
        </NavLink>

      </nav>

      {showError && !signedInUser && (
        <div className="navbar-error" role="alert">

          <div>
            <strong>Sign-in required</strong>

            <p>
              Please sign in first to access My Trips.
            </p>
          </div>

          <button
            type="button"
            className="navbar-error-close"
            onClick={() => setShowError(false)}
            aria-label="Close error message"
          >
            ×
          </button>

        </div>
      )}

    </header>
  );
}

export default Navbar;