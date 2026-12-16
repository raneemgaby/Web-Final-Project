import { Link } from "react-router-dom";
import Coins from "../components/Coins";
import Flights from "../components/Flights";
import "./AccountPage.css";
import { useState } from "react";
import { logoutAccount } from "../services/authApi";

function formatName(value) {
  return (value ?? "")
    .trim()
    .replace(/\b\w/g, letter => letter.toUpperCase());
}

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

    const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    setIsLoggingOut(true);
    setLogoutError("");

    try {
      const response = await logoutAccount();

      if (!response.ok) {
        throw new Error("Unable to log out.");
      }

      window.location.replace("/");
    } catch {
      setLogoutError("Unable to log out. Please try again.");
      setIsLoggingOut(false);
    }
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

          <Link to="/login" className="account-login-button">
            Sign in
          </Link>
        </section>
      </main>
    );
  }

  const firstName = formatName(signedInUser.firstName);
  const lastName = formatName(signedInUser.lastName);
  const fullName = `${firstName} ${lastName}`.trim();

  const initials =
    `${firstName.charAt(0)}${lastName.charAt(0)}`;

  const personalInformation = [
    {
      label: "Full name",
      value: fullName
    },
    {
      label: "Title",
      value: signedInUser.title
    },
    {
      label: "Gender",
      value: signedInUser.Gender ?? signedInUser.gender
    },
    {
      label: "Date of birth",
      value: signedInUser.DateOfBirth ?? signedInUser.dateOfBirth
    },
    {
      label: "Nationality",
      value: signedInUser.Nationality ?? signedInUser.nationality
    },
    {
      label: "Passenger ID",
      value: signedInUser.passengerId
    },
    {
      label: "Email address",
      value: signedInUser.email
    },
    {
      label: "Phone number",
      value: signedInUser.phone
    }
  ];

  return (
    <main className="account-page">
      <h1>My Account</h1>

      <section className="account-details">
        <div className="account-profile">
          <div
            className="account-profile-icon"
            aria-hidden="true"
          >
            {initials}
          </div>

          <div>
            <h2>{fullName}</h2>
            <p>Personal Information</p>
          </div>
        </div>

        <div className="account-information">
          {personalInformation.map(({ label, value }) => (
            <div
              className="account-information-row"
              key={label}
            >
              <span>{label}</span>
              <strong>{value || "Not available"}</strong>
            </div>
          ))}
        </div>
      </section>

      <Coins coinBalance={signedInUser.coinBalance ?? 0} />

      <Flights />

      <footer className="account-logout">
        <button
    
        type="button"
        className="account-logout-button"
        onClick={handleLogout}
        disabled={isLoggingOut}
        >
            {isLoggingOut ? "Logging out..." : "Log out"}
        </button>

        {logoutError && (
            <p className="account-logout-error" role="alert">
                {logoutError}
            </p>
        )}
      </footer>
    </main>
  );
}

export default AccountPage;