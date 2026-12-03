import { useState } from "react";
import { useLocation } from "react-router-dom";
import FlightCard from "../components/FlightCard";
import SearchForm from "../components/SearchForm";
import flights from "../data/flights";

function SearchResults() {
  const location = useLocation();
  const emptySearch = {
  from: "",
  to: "",
  departureDate: "",
  returnDate: "",
  adults: 1,
  children: 0
};
const initialSearch = {
  ...emptySearch,
  ...location.state
};

const [searchData, setSearchData] = useState(initialSearch);
function handleSearch(data) {
  setSearchData(data);
}
  return (
    <div className="search-page">
      <div className="search-container">
        <h1>Available Flights</h1>
        <SearchForm 
          searchData={searchData} 
          onSearch={handleSearch}
        />
         <div className="flight-list">

          {flights.map((flight) => (

            <FlightCard
              key={flight.id}
              flight={flight}
            />

          ))}

        </div>
      </div>

    </div>
  );
}

export default SearchResults;