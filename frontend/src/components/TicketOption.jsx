function TicketOption({ flightClass,formattedPrice,seats,selected,onSelect,disabled }) {
  return (
    <div
      className={`ticket-option ${selected ? "selected" : ""} ${
        disabled ? "unavailable" : ""
      }`}
      aria-disabled={disabled}
      onClick={() => {
        if (!disabled) {
          onSelect();
        }
      }}
    >
      <h4>{flightClass}</h4>
       <p className="ticket-price">
        {formattedPrice}
      </p>

      <p className="ticket-seats">
        {seats} seats left
      </p>
      {selected && !disabled && (
        <span className="selected-label">
          Selected
        </span>
      )}
      {disabled && (
        <span className="unavailable-label">
          Not enough seats
        </span>
      )}


    </div>
  );
}
export default TicketOption;