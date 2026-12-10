import "./FlightDetails.css";

function FlightDetails({ flight, ticketClass = "Economy" }) {

    if (!flight) {
        return (
            <main className="flight-details-page">
                <section className="flight-details-card">
                    <h2>No flight selected</h2>
                    <p>Please select a flight before continuing.</p>
                </section>
            </main>
        );
    }

    return (
        <main className="flight-details-page">

            <h1>Flight Details & Passenger Info</h1>

            <section className="flight-details-card">
                <h2>Flight Information</h2>

                <div className="flight-information">

                    <div>
                        <span>Departure</span>
                        <h3>{flight.from}</h3>
                        <p>{flight.departureTime}</p>
                    </div>

                    <div className="flight-direction">
                        ✈
                    </div>

                    <div>
                        <span>Destination</span>
                        <h3>{flight.to}</h3>
                        <p>{flight.arrivalTime}</p>
                    </div>

                </div>

                <div className="flight-extra-information">
                    <p>Flight Number: {flight.flightNumber}</p>
                    <p>Date: {flight.date}</p>
                    <p>Class: {ticketClass}</p>
                </div>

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