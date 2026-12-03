function TicketOption({ flightClass,formattedPrice,seats,selected,onSelect }) {
  return (
    <div
      className={`ticket-option ${selected ? "selected" : ""}`}
      onClick={onSelect}>
      <h4>{flightClass}</h4>
       <p className="ticket-price">
        {formattedPrice}
      </p>

      <p className="ticket-seats">
        {seats} seats left
      </p>
      {selected && (
        <span className="selected-label">
          Selected
        </span>
      )}


    </div>
  );
}
export default TicketOption;