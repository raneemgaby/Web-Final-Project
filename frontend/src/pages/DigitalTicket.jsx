import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { verifyTicket } from "../api/bookings";

import "../styles/ticket.css";

const ticketStatuses = {
  confirmed: {
    title: "Booking Confirmed",
    description: "This booking is currently confirmed.",
    symbol: "✓"
  },

  cancelled: {
    title: "Booking Cancelled",
    description: "This ticket is no longer valid for travel.",
    symbol: "×"
  },

  completed: {
    title: "Trip Completed",
    description: "This flight has already been completed.",
    symbol: "✓"
  },

  departed: {
    title: "Flight Departed",
    description: "This flight has already departed.",
    symbol: "✈"
  }
};

function DigitalTicket() {
  const { reference } = useParams();

  const [ticket, setTicket] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadTicket() {
      setIsLoading(true);
      setError("");
      setTicket(null);

      try {
        const data = await verifyTicket(
          reference,
          controller.signal
        );

        if (!controller.signal.aborted) {
          setTicket(data);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadTicket();

    return () => controller.abort();
  }, [reference, reloadKey]);

  const status = ticketStatuses[ticket?.status] || {
    title: "Unknown Booking Status",
    description: "Please contact Cloud Airlines.",
    symbol: "?"
  };

  return (
    <main className="digital-ticket-page">
      <header className="digital-ticket-header">
        <span className="digital-ticket-brand">
          ✈ Cloud Airlines
        </span>

        <span>Digital Ticket Verification</span>
      </header>

      {isLoading ? (
        <section
          className="digital-ticket-message"
          role="status"
        >
          <h2>Verifying your ticket...</h2>
          <p>Please wait a moment.</p>
        </section>
      ) : error ? (
        <section
          className="digital-ticket-message"
          role="alert"
        >
          <h2>Unable to verify ticket</h2>

          <p>{error}</p>

          <button
            type="button"
            className="digital-ticket-button"
            onClick={() =>
              setReloadKey((previous) => previous + 1)
            }
          >
            Try Again
          </button>
        </section>
      ) : ticket && (
        <article className="digital-ticket-card">
          <div
            className={`digital-ticket-status ${ticket.status}`}
          >
            <div className="digital-ticket-status-icon">
              {status.symbol}
            </div>

            <h1>{status.title}</h1>

            <p>{status.description}</p>
          </div>

          <div className="digital-ticket-content">
            <div className="digital-ticket-reference">
              <span>Booking Reference</span>
              <strong>{ticket.bookingReference}</strong>
            </div>

            <div className="digital-ticket-airline">
              <h2>{ticket.airline}</h2>
              <p>{ticket.flightNumber}</p>
            </div>

            <div className="digital-ticket-route">
              <div className="digital-ticket-airport">
                <span>{ticket.departureTime}</span>
                <strong>{ticket.departureAirport}</strong>
                <p>{ticket.departureCity}</p>
              </div>

              <div className="digital-ticket-plane">
                ✈
              </div>

              <div className="digital-ticket-airport">
                <span>{ticket.arrivalTime}</span>
                <strong>{ticket.arrivalAirport}</strong>
                <p>{ticket.arrivalCity}</p>
              </div>
            </div>

            <div className="digital-ticket-information">
              <div>
                <span>Departure Date</span>
                <strong>{ticket.departureDate}</strong>
              </div>

              <div>
                <span>Ticket Class</span>
                <strong>
                  {ticket.ticketClass.toUpperCase()}
                </strong>
              </div>

              <div>
                <span>Booking Status</span>
                <strong>{ticket.status}</strong>
              </div>
            </div>

            <button
              type="button"
              className="digital-ticket-button"
              onClick={() =>
                setReloadKey((previous) => previous + 1)
              }
            >
              Refresh Ticket Status
            </button>

            <p className="digital-ticket-notice">
              This page displays booking information only.
              It is not a boarding pass or proof of identity.
            </p>
          </div>
        </article>
      )}

      <Link
        to="/"
        className="digital-ticket-back"
      >
        Back to Cloud Airlines
      </Link>

      <footer className="digital-ticket-footer">
        Cloud Airlines · Digital Ticket Service
      </footer>
    </main>
  );
}

export default DigitalTicket;