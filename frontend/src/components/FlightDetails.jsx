function FlightDetails({ flight, selectedClass }) {
  const ticket = flight.classes?.[selectedClass] ?? {};
  const services = flight.services ?? {};
  function formatBaggage(weight) {
    if (weight == null) {
        return "Not specified";
    }

    return `${weight} kg`;
  }

  function formatAvailability(value) {
    if (value == null) {
      return "Not specified";
    }

    return value ? "Available" : "Not available";
  }

  function formatCondition(value) {
    if (value == null) {
      return "Not specified";
    }

    return value ? "Yes" : "No";
  }

  function formatWifi() {
    if (services.wifi == null) {
      return "Not specified";
    }

    if (!services.wifi) {
      return "Not available";
    }

    if (ticket.wifiIncluded == null) {
      return "Available — cost not specified";
    }

    return ticket.wifiIncluded
      ? "Included"
      : "Available at extra cost";
  }
  return (
    <div className="flight-details">

      <div className="flight-details-aircraft">
        <strong>Aircraft:</strong>
        <span>{flight.aircraft ?? "Not specified"}</span>
      </div>
      <div className="flight-details-grid">
        <div className="flight-details-section">
          <h4>Baggage</h4>

          <p>
            Cabin baggage: {formatBaggage(ticket.cabinBaggage)}
          </p>

          <p>
            Checked baggage: {formatBaggage(ticket.checkedBaggage)}
          </p>

        </div>
        <div className="flight-details-section">

          <h4>Onboard Services</h4>

          <p>
            Meal: {ticket.meal ?? "Not specified"}
          </p>

          <p>
            Wi-Fi: {formatWifi()}
          </p>

          <p>
            Entertainment: {formatAvailability(services.entertainment)}
          </p>

          <p>
            USB charging: {formatAvailability(services.usbCharging)}
          </p>
        </div> 
        <div className="flight-details-section">
          <h4>Ticket Conditions</h4>
          <p>
            Refundable: {formatCondition(ticket.refundable)}
          </p>
          <p>
            Priority boarding: {formatCondition(ticket.priorityBoarding)}
          </p>
        </div>
      </div>
    </div>
  );
}
export default FlightDetails;