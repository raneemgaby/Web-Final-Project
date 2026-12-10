import { useEffect, useState } from "react";
import { getAirports } from "../services/airportApi";
function SearchSummary({
  from,
  to,
  departureDate,
  returnDate,
  adults,
  children
}) {
  const [airports, setAirports] = useState([]);

  useEffect(() => {
    let ignore = false;

    async function loadAirports() {
      try {
        const data = await getAirports();

        if (!ignore) {
          setAirports(data);
        }
      } catch (error) {
        console.error("Failed to load airport names:", error);
      }
    }

    loadAirports();

    return () => {
      ignore = true;
    };
  }, []);

  function getAirportLabel(code) {
    const airport = airports.find(
      (item) => item.code === code
    );

    return airport
      ? `${airport.city} (${airport.code})`
      : code;
  }
  return (
    <div className="search-summary">

      <div className="summary-item">
        <span>FROM</span>
        <strong>{getAirportLabel(from)}</strong>
      </div>

      <div className="summary-item">
        <span>DESTINATION</span>
        <strong>{getAirportLabel(to)}</strong>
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