import { Link } from "react-router-dom";
import Coins from "../components/Coins";
import Flights from "../components/Flights";
import "./AccountPage.css";

function AccountPage({ signedInUser }) {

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
                        👤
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

                </div>

            </section>

            <Coins coinBalance={signedInUser.coins ?? 0} />

            <Flights bookings={signedInUser.bookings ?? []} />

        </main>
    );
}

export default AccountPage;