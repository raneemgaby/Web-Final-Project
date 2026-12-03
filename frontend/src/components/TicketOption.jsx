function TicketOption({ flightClass,formattedPrice,seats }) {
  return (
    <div className="ticket-option">
      <h4>{flightClass}</h4>
       <p className="ticket-price">
        {formattedPrice}
      </p>

      <p className="ticket-seats">
        {seats} seats left
      </p>


    </div>
  );
}
export default TicketOption;