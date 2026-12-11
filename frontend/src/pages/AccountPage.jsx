import { Link } from "react-router-dom";
import Coins from "../components/Coins";
import Flights from "../components/Flights";
import "./AccountPage.css";

function AccountPage({
  signedInUser,
  isCheckingSession = false
}) {
  if (isCheckingSession) {
    return (
      <main className="account-page">
        <h1>My Account</h1>
        <p>Loading account information...</p>
      </main>
    );
  }

  if (!signedInUser) {
    return (
      <main className="account-page">
        <h1>My Account</h1>

        <section className="account-login-message">
          <h2>You are not signed in</h2>

          <p>
            Please sign in to view your account information.
          </p>

          <Link
            to="/login"
            className="account-login-button"
          >
            Sign-in
          </Link>
        </section>
      </main>
    );
  }

  const fullName =
    `${signedInUser.firstName} ${signedInUser.lastName}`;

  return (
    <main className="account-page">
      <h1>My Account</h1>

      <section className="account-details">
        <div className="account-profile">
          <div
            className="account-profile-icon"
            aria-hidden="true"
          >
            {"\u{1F464}"}
          </div>

          <div>
            <h2>{fullName}</h2>
            <p>Personal Information</p>
          </div>
        </div>

        <div className="account-information">
          <div className="account-information-row">
            <span>Full name</span>
            <strong>{fullName}</strong>
          </div>

          <div className="account-information-row">
            <span>Email address</span>
            <strong>{signedInUser.email}</strong>
          </div>

          <div className="account-information-row">
            <span>Passenger ID</span>
            <strong>
              {signedInUser.passengerId ?? "Not available"}
            </strong>
          </div>

          <div className="account-information-row">
            <span>Phone number</span>
            <strong>
              {signedInUser.phone ?? "Not available"}
            </strong>
          </div>

          <div className="account-information-row">
            <span>Nationality</span>
            <strong>
              {signedInUser.nationality ?? "Not available"}
            </strong>
          </div>
        </div>
      </section>

      <Coins coinBalance={signedInUser.coinBalance ?? 0} />

      <Flights />
    </main>
  );
}

export default AccountPage;