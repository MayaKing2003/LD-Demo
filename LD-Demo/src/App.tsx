import { useState } from "react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { LDProvider } from "launchdarkly-react-client-sdk";
import "./App.css";

function WeatherCard({
  city,
  temp,
  condition,
}: {
  city: string;
  temp: string;
  condition: string;
}) {
  return (
    <div className="card">
      <h2>{city}</h2>
      <p className="temp">{temp}</p>
      <p className="condition">{condition}</p>
      <button>Refresh</button>
    </div>
  );
}

function App() {
  // State for search input
  const [search, setSearch] = useState("");
  // Placeholder for dynamic weather data
  const [cards, setCards] = useState([
    { city: "San Francisco", temp: "22°C", condition: "Sunny" },
    { city: "New York", temp: "18°C", condition: "Cloudy" },
  ]);

  // Handler for search (placeholder, not fetching yet)
  const handleSearch = () => {
    if (search.trim() === "") return;
    // Add a new card with placeholder values
    setCards([
      ...cards,
      { city: search, temp: "--°C", condition: "Loading..." },
    ]);
    setSearch("");
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header>
        <h1>My Weather App</h1>
      </header>
      {/* Search box */}
      <div className="search-box">
        <input
          type="text"
          placeholder="Enter city"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button onClick={handleSearch}>Add City</button>
      </div>

      {/* Main body */}
      <main>
        {/* Basic View */}
        <section className="weather-section">
          {cards.map((card, index) => (
            <WeatherCard
              key={index}
              city={card.city}
              temp={card.temp}
              condition={card.condition}
            />
          ))}
        </section>

        {/* Detailed view */}
        <section className="placeholder-section">
          <p>place holder text </p>
        </section>
      </main>
    </div>
  );
}

// A "context" is a data object representing users, devices, organizations, and other entities.
const context = {
  kind: "user",
  key: "EXAMPLE_CONTEXT_KEY",
  email: "biz@face.dev",
};

// The clientSideID is your SDK key.
// This value is automatically retrieved from LaunchDarkly.
createRoot(document.getElementById("root") as HTMLElement).render(
  <StrictMode>
    <LDProvider clientSideID="69a8cccec00e600a78491594" context={context}>
      <App />
    </LDProvider>
  </StrictMode>,
);

export default App;
