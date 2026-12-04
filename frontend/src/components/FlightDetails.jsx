function FlightDetails({ flight, selectedClass }) {
  const ticket = flight.classes[selectedClass];
  const services = flight.services;
  return (
    <div className="flight-details">

      <div className="flight-details-aircraft">
        <strong>Aircraft:</strong>
        <span>{flight.aircraft}</span>
      </div>
      <div className="flight-details-grid">
        <div className="flight-details-section">
          <h4>Baggage</h4>

          <p>
            Cabin baggage: {ticket.cabinBaggage} kg
          </p>

          <p>
            Checked baggage: {ticket.checkedBaggage} kg
          </p>

        </div>
        <div className="flight-details-section">

          <h4>Onboard Services</h4>

          <p>
            Meal: {ticket.meal}
          </p>

          <p>
            Wi-Fi: {
              services.wifi
                ? ticket.wifiIncluded
                  ? "Included"
                  : "Available at extra cost"
                : "Not available"
            }
          </p>

          <p>
            Entertainment: {
              services.entertainment
                ? "Available"
                : "Not available"
            }
          </p>

          <p>
            USB charging: {
              services.usbCharging
                ? "Available"
                : "Not available"
            }
          </p>
        </div> 
        <div className="flight-details-section">
          <h4>Ticket Conditions</h4>
          <p>
            Refundable: {
              ticket.refundable ? "Yes" : "No"
            }
          </p>
          <p>
            Priority boarding: {
              ticket.priorityBoarding ? "Yes" : "No"
            }
          </p>
        </div>
      </div>
    </div>
  );
}
export default FlightDetails;