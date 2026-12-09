function TicketOption({ flightClass,formattedPrice,seats,selected,onSelect,disabled }) {
  return (
    <button
      type="button"
      className={`ticket-option ${selected ? "selected" : ""} ${
        disabled ? "unavailable" : ""
      }`}
      aria-pressed={selected}
      disabled={disabled}
      onClick={onSelect}
    >
      <span className="ticket-class-name">
        {flightClass}
      </span>
      <span className="ticket-price">
        {formattedPrice}
      </span>
      <span className="ticket-seats">
        {seats} seats left
      </span>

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

    </button>
  );
}
export default TicketOption;