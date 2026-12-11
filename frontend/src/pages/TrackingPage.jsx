import { useState } from "react";
import "./TrackingPage.css";

function TrackingPage({ flights = [] }) {
    const [flightNumber, setFlightNumber] = useState("");
    const [searchedFlight, setSearchedFlight] = useState("");
    const [flightResult, setFlightResult] = useState(null);
    const [error, setError] = useState("");

    function handleFlightNumberChange(event) {
        setFlightNumber(event.target.value.toUpperCase());
        setSearchedFlight("");
        setFlightResult(null);
        setError("");
    }

    function formatFlightNumber(value) {
        return value.replace(/\s/g, "").toUpperCase();
    }

    function validateFlightNumber(value) {
        const pattern = /^(?:[A-Z]{2}|[A-Z][0-9]|[0-9][A-Z])[0-9]{1,5}$/;

        return pattern.test(value);
    }

    function handleSearch(event) {
        event.preventDefault();

        setError("");
        setSearchedFlight("");
        setFlightResult(null);

        const formattedFlightNumber = formatFlightNumber(flightNumber);

        if (!formattedFlightNumber) {
            setError("Please enter a flight number.");
            return;
        }

        if (!validateFlightNumber(formattedFlightNumber)) {
            setError(
                "Please enter a valid flight number (e.g. CA 20001)."
            );
            return;
        }

        const airlineCode = formattedFlightNumber.slice(0, 2);
        const flightDigits = formattedFlightNumber.slice(2);

        const displayFlightNumber = `${airlineCode} ${flightDigits}`;

        setFlightNumber(displayFlightNumber);
        setSearchedFlight(displayFlightNumber);

        const matchingFlight = flights.find(
            flight =>
                formatFlightNumber(flight.flightNumber) ===
                formattedFlightNumber
        );

        setFlightResult(matchingFlight || null);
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

            {searchedFlight && !flightResult && (
                <section className="tracking-result">

                    <h2>Flight {searchedFlight}</h2>

                    <p>
                        {flights.length === 0
                            ? "Flight information is currently unavailable."
                            : "No matching flight was found."}
                    </p>

                </section>
            )}

            {flightResult && (
                <section className="tracking-result">

                    <div className="tracking-result-header">

                        <div>
                            <h2>{flightResult.flightNumber}</h2>

                            <p className="tracking-airline">
                                {flightResult.airline || "Airline unavailable"}
                            </p>
                        </div>

                    </div>

                    <div className="tracking-flight-route">

                        <div className="tracking-airport">

                            <span>Departure</span>

                            <h3>{flightResult.from}</h3>

                            <strong>
                                {flightResult.departureTime}
                            </strong>

                        </div>

                        <span
                            className="tracking-airplane"
                            aria-hidden="true"
                        >
                            ✈
                        </span>

                        <div className="tracking-airport">

                            <span>Arrival</span>

                            <h3>{flightResult.to}</h3>

                            <strong>
                                {flightResult.arrivalTime}
                            </strong>

                        </div>

                    </div>

                    <div className="tracking-status-row">

                        <span>Flight status</span>

                        <strong>
                            {flightResult.status || "Unavailable"}
                        </strong>

                    </div>

                </section>
            )}

        </main>
    );
}

export default TrackingPage;