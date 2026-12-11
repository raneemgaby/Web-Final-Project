import { NavLink } from "react-router-dom";
import "./Navbar.css";

function Navbar({ signedInUser }) {

  return (
    <header className="cloud-navbar">

      <div className="navbar-top">

        <NavLink to="/" className="navbar-logo">
          <span aria-hidden="true">✈</span>
          Cloud Airlines
        </NavLink>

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

      <nav
        className="navbar-navigation"
        aria-label="Main navigation"
      >

        <NavLink to="/" end>
          Home
        </NavLink>

        <NavLink to="/tracking">
          Flight Tracking
        </NavLink>

        <NavLink to={signedInUser ? "/flights" : "/login"}>
          My Trips
        </NavLink>

      </nav>

    </header>
  );
}

export default Navbar;