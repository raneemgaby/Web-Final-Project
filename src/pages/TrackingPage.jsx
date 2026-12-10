import { useState } from "react";
import "./TrackingPage.css";

function TrackingPage() {
    const [flightNumber, setFlightNumber] = useState("");
    const [searchedFlight, setSearchedFlight] = useState("");
    const [error, setError] = useState("");

    function handleFlightNumberChange(event) {
        setFlightNumber(event.target.value.toUpperCase());
        setSearchedFlight("");
        setError("");
    }

    function formatFlightNumber(value) {
        return value.replace(/\s/g, "").toUpperCase();
    }

    function validateFlightNumber(value) {
        const pattern = /^(?:[A-Z]{2}|[A-Z][0-9]|[0-9][A-Z])[0-9]{1,4}$/;

        return pattern.test(value);
    }

    function handleSearch(event) {
        event.preventDefault();

        setError("");
        setSearchedFlight("");

        const formattedFlightNumber = formatFlightNumber(flightNumber);

        if (!formattedFlightNumber) {
            setError("Please enter a flight number.");
            return;
        }

        if (!validateFlightNumber(formattedFlightNumber)) {
            setError(
                "Please enter a valid flight number (e.g. TK 1981)."
            );
            return;
        }

        const airlineCode = formattedFlightNumber.slice(0, 2);
        const flightDigits = formattedFlightNumber.slice(2);

        const displayFlightNumber = `${airlineCode} ${flightDigits}`;

        setFlightNumber(displayFlightNumber);
        setSearchedFlight(displayFlightNumber);
    }

    return (
        <main className="tracking-page">

            <h1>Flight Tracking</h1>

            <p className="tracking-description">
                Enter your flight number to check its status.
            </p>

            <form
                className="tracking-form"
                onSubmit={handleSearch}
            >

                <label htmlFor="flight-number">
                    Flight Number
                </label>

                <input
                    id="flight-number"
                    type="text"
                    placeholder="e.g. TK 1981"
                    value={flightNumber}
                    onChange={handleFlightNumberChange}
                    aria-invalid={Boolean(error)}
                    aria-describedby={
                        error ? "flight-number-error" : undefined
                    }
                    required
                />

                {error && (
                    <p
                        id="flight-number-error"
                        className="tracking-error"
                        role="alert"
                    >
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={!flightNumber.trim()}
                >
                    Track Flight
                </button>

            </form>

            {searchedFlight && (
                <section className="tracking-result">

                    <h2>Flight {searchedFlight}</h2>

                    <p>
                        Flight status information is not available yet.
                    </p>

                </section>
            )}

        </main>
    );
}

export default TrackingPage;