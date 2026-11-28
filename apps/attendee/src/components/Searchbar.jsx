import { useState } from "react";
import "./SearchBar.css";

function SearchBar() {

  // Store the values entered by the user
  const [location, setLocation] = useState("");
  const [date, setDate] = useState("");
  const [keyword, setKeyword] = useState("");

  // Handle search submission
  function handleSearch(e) {
    e.preventDefault();

    console.log({
      location,
      date,
      keyword
    });
  }

  return (
    <form className="search-bar" onSubmit={handleSearch}>

      {/* Location */}
      <div className="search-field">
        <label>LOCATION</label>
        <input
          type="text"
          placeholder="Where?"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />
      </div>

      {/* Dates */}
      <div className="search-field">
        <label>DATES</label>
        <input
          type="text"
          placeholder="Add dates"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>

      {/* Search keyword */}
      <div className="search-field">
        <label>SEARCH</label>
        <input
          type="text"
          placeholder="Artist, team or event"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
      </div>

      {/* Search button */}
      <button type="submit" className="search-btn">
        Search
      </button>

    </form>
  );
}

export default SearchBar;