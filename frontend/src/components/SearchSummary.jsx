function SearchSummary({
  from,
  to,
  departureDate,
  returnDate,
  adults,
  children
}) {
  return (
    <div className="search-summary">

      <div className="summary-item">
        <span>FROM</span>
        <strong>{from}</strong>
      </div>

      <div className="summary-item">
        <span>DESTINATION</span>
        <strong>{to}</strong>
      </div>

      <div className="summary-item">
        <span>LEAVING DATE</span>
        <strong>{departureDate}</strong>
      </div>

      <div className="summary-item">
        <span>RETURNING DATE</span>
        <strong>{returnDate || "One way"}</strong>
      </div>

      <div className="summary-item">
        <span>PASSENGERS</span>
        <strong>
          {adults} Adults, {children} Children
        </strong>
      </div>

    </div>
  );
}

export default SearchSummary;
