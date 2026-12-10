import { useState } from "react";
import "./TrackingPage.css";

function TrackingPage() {
    const [flightNumber, setFlightNumber] = useState("");
    const [searchedFlight, setSearchedFlight] = useState("");

    function handleFlightNumberChange(event) {
        setFlightNumber(event.target.value.toUpperCase());
        setSearchedFlight("");
    }

    function handleSearch(event) {
        event.preventDefault();

        const formattedFlightNumber = flightNumber.trim();

        if (!formattedFlightNumber) {
            return;
        }

        setSearchedFlight(formattedFlightNumber);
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
                    required
                />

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