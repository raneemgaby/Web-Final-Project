import { useState } from "react";
import FlightCard from "../components/FlightCard";
import SearchForm from "../components/SearchForm";
import flights from "../data/flights";

function SearchResults() {
  const emptySearch = {
  from: "",
  to: "",
  departureDate: "",
  returnDate: "",
  adults: 1,
  children: 0
};

const [searchData, setSearchData] = useState(emptySearch);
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