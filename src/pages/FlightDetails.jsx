import { useState } from "react";
import "./FlightDetails.css";

function FlightDetails() {

    return (
        <main className="flight-details-page">

            <h1>Flight Details & Passenger Info</h1>

            <section className="flight-details-card">
                <h2>Flight Information</h2>
            </section>

            <section className="flight-details-card">
                <h2>Food Options</h2>
                <p>Choose your meal for this flight.</p>
            </section>

            <section className="flight-details-card">
                <h2>Choose Your Seat</h2>
                <p>Select your preferred seat.</p>
            </section>

            <section className="flight-details-card">
                <h2>Extra Baggage</h2>
                <p>Select additional baggage if needed.</p>
            </section>

            <section className="flight-price-summary">
                <span>Total</span>
                <strong>$0</strong>
            </section>

            <button
                type="button"
                className="flight-continue-button"
            >
                Continue
            </button>

        </main>
    );
}

export default FlightDetails;