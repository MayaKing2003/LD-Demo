import { useState, useEffect } from "react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { LDProvider } from "launchdarkly-react-client-sdk";
import { LineChart, Line, XAxis, YAxis, Tooltip } from "recharts";
import { useFlags } from "launchdarkly-react-client-sdk";
import { FaSun, FaMoon } from "react-icons/fa";
import "./App.css";

// Type for API response
interface WeatherData {
  name: string;
  main: { temp: number };
  weather: {
    description: string;
    icon: string;
  }[];
}

// Weather card component
function WeatherCard({
  city,
  temp,
  condition,
  icon,
}: {
  city: string;
  temp: string;
  condition: string;
  icon: string;
}) {
  return (
    <div className="card">
      <h2>{city}</h2>
      <img
        src={`https://openweathermap.org/img/wn/${icon}@2x.png`}
        alt={condition}
      />
      <p className="temp">{temp}</p>
      <p className="condition">{condition}</p>
    </div>
  );
}

function MiniWeatherCard({
  day,
  high,
  low,
  icon,
}: {
  day: string;
  high: number;
  low: number;
  icon: string;
}) {
  return (
    <div className="mini-card">
      <p className="day">{day}</p>

      <img
        src={`https://openweathermap.org/img/wn/${icon}.png`}
        alt="forecast"
      />

      <p>
        {high}° / {low}°
      </p>
    </div>
  );
}

function TempGraph({ data }: { data: { time: string; temp: number }[] }) {
  return (
    <LineChart width={350} height={200} data={data}>
      <XAxis dataKey="time" />
      <YAxis label={{ value: "°F", angle: -90, position: "insideLeft" }} />
      <Tooltip />
      <Line type="monotone" dataKey="temp" />
    </LineChart>
  );
}

function App() {
  // State for search input
  const [search, setSearch] = useState("");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [forecast, setForecast] = useState<{ time: string; temp: number }[]>(
    [],
  );
  const [dailyForecast, setDailyForecast] = useState<
    { day: string; high: number; low: number; icon: string }[]
  >([]);
  const { "dark-mode": darkModeUI } = useFlags();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const API_KEY = "c5c0e449804220456eb942fb683356b7";

  // Fetch weather by city
  const fetchWeather = async (city: string) => {
    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=imperial`,
      );
      const data = await response.json();
      if (response.ok) {
        setWeather(data);
        fetchForecast(city);
      } else {
        setWeather(null);
        console.error("City not found:", data.message);
      }
    } catch (err) {
      console.error("Network error:", err);
      setWeather(null);
    }
  };

  const fetchForecast = async (city: string) => {
    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=imperial`,
      );

      const data = await response.json();

      if (response.ok) {
        const temps = data.list.slice(0, 5).map((item: any) => {
          const date = new Date(item.dt_txt);

          const time = date.toLocaleTimeString("en-US", {
            hour: "numeric",
            hour12: true,
          });

          return {
            time,
            temp: Math.round(item.main.temp),
          };
        });

        setForecast(temps);

        const days: Record<string, { temps: number[]; icon: string }> = {};

        data.list.forEach((item: any) => {
          const date = new Date(item.dt_txt);

          const day = date.toLocaleDateString("en-US", {
            weekday: "short",
          });

          if (!days[day]) {
            days[day] = {
              temps: [],
              icon: item.weather[0].icon,
            };
          }

          days[day].temps.push(item.main.temp);
        });

        const daily = Object.entries(days)
          .slice(0, 5)
          .map(([day, info]) => ({
            day,
            high: Math.round(Math.max(...info.temps)),
            low: Math.round(Math.min(...info.temps)),
            icon: info.icon,
          }));

        setDailyForecast(daily);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Load default city on mount
  useEffect(() => {
    fetchWeather("San Francisco");
  }, []);

  // Handle search input
  const handleSearch = () => {
    if (search.trim() === "") return;
    fetchWeather(search);
    setSearch("");
  };

  return (
    <div className={`app-container ${isDarkMode ? "dark-mode" : ""}`}>
      {/* Header */}
      <header>My Weather App</header>
      {/* Search box */}
      <div className="search-box">
        <input
          type="text"
          placeholder="Enter city"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button onClick={handleSearch}>Search</button>
      </div>

      {/* Main body */}
      <main>
        {/* Basic View */}
        <section className="weather-section">
          {weather ? (
            <>
              <WeatherCard
                city={weather.name}
                icon={weather.weather[0].icon}
                temp={`${weather.main.temp}°F`}
                condition={weather.weather[0].description}
              />
              <TempGraph data={forecast} />
            </>
          ) : (
            <p>Loading weather...</p>
          )}
        </section>

        {/* Detailed view */}
        <section className="placeholder-section">
          {dailyForecast.map((day) => (
            <MiniWeatherCard
              key={day.day}
              day={day.day}
              high={day.high}
              low={day.low}
              icon={day.icon}
            />
          ))}
        </section>
      </main>

      {/* {darkModeUI && (*/}
      <button
        className="dark-toggle"
        onClick={() => setIsDarkMode(!isDarkMode)}
      >
        {isDarkMode ? <FaSun color="#fff" /> : <FaMoon color="#000" />}
      </button>
      {/*)}*/}
    </div>
  );
}

// A "context" is a data object representing users, devices, organizations, and other entities.
const context = {
  kind: "user",
  key: "EXAMPLE_CONTEXT_KEY",
  email: "biz@face.dev",
  region: "beta",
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
