import { useState, useEffect } from "react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import {
  LDProvider,
  useFlags,
  useLDClient,
} from "launchdarkly-react-client-sdk";
import { LineChart, Line, XAxis, YAxis, Tooltip } from "recharts";
import { FaSun, FaMoon } from "react-icons/fa";
import "./App.css";

// Type for API response
interface WeatherData {
  name: string;
  main: { temp: number };
  weather: { description: string; icon: string }[];
}

function WeatherCard({ city, temp, condition, icon }: any) {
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

function MiniWeatherCard({ day, high, low, icon }: any) {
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

// Demo users
const demoUsers = {
  beta1: {
    kind: "user",
    key: "beta_user_1",
    email: "beta1@test.com",
    region: "beta",
    location: "San Francisco",
  },
  beta2: {
    kind: "user",
    key: "beta_user_2",
    email: "beta2@test.com",
    region: "beta",
    location: "San Francisco",
  },
  beta3: {
    kind: "user",
    key: "beta_user_3",
    email: "beta3@test.com",
    region: "beta",
    location: "San Francisco",
  },
  beta4: {
    kind: "user",
    key: "beta_user_4",
    email: "beta4@test.com",
    region: "beta",
    location: "San Francisco",
  },
  beta5: {
    kind: "user",
    key: "beta_user_5",
    email: "beta5@test.com",
    region: "beta",
    location: "San Francisco",
  },
  beta6: {
    kind: "user",
    key: "beta_user_6",
    email: "beta6@test.com",
    region: "beta",
    location: "San Francisco",
  },
  beta7: {
    kind: "user",
    key: "beta_user_7",
    email: "beta7@test.com",
    region: "beta",
    location: "San Francisco",
  },
  beta8: {
    kind: "user",
    key: "beta_user_8",
    email: "beta8@test.com",
    region: "beta",
    location: "San Francisco",
  },
  beta9: {
    kind: "user",
    key: "beta_user_9",
    email: "beta9@test.com",
    region: "beta",
    location: "San Francisco",
  },
  beta10: {
    kind: "user",
    key: "beta_user_10",
    email: "beta10@test.com",
    region: "beta",
    location: "San Francisco",
  },
  newYork: {
    kind: "user",
    key: "user_ny",
    email: "ny@test.com",
    region: "us-east",
    location: "New York",
  },
  london: {
    kind: "user",
    key: "user_london",
    email: "london@test.com",
    region: "eu",
    location: "London",
  },
  tokyo: {
    kind: "user",
    key: "user_tokyo",
    email: "tokyo@test.com",
    region: "asia",
    location: "Tokyo",
  },
};

const context = demoUsers.newYork;

const App = () => {
  const [search, setSearch] = useState("");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [forecast, setForecast] = useState<{ time: string; temp: number }[]>(
    [],
  );
  const [dailyForecast, setDailyForecast] = useState<any[]>([]);
  //const [isReady, setIsReady] = useState(false);
  const [selectedUserKey, setSelectedUserKey] =
    useState<keyof typeof demoUsers>("newYork");
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [currentUser, setCurrentUser] = useState(context);

  //const ldClient = useLDClient();
  const flags = useFlags();
  const darkModeFlag = flags?.darkMode ?? false;
  const detailedForecastFlag = flags?.detailedForecast ?? false;

  const API_KEY = "c5c0e449804220456eb942fb683356b7";

  // // Wait for LD client initialization
  // useEffect(() => {
  //   if (!ldClient) return;

  //   const init = async () => {
  //     try {
  //       await ldClient.waitForInitialization();
  //       console.log("LD initialized, all flags:", ldClient.allFlags());
  //       setIsReady(true);
  //     } catch (err) {
  //       console.error("LD failed to init:", err);
  //       setIsReady(true);
  //     }
  //   };

  //   init();
  // }, [ldClient]);

  const ldClient = useLDClient();
  const isReady = !!ldClient;

  useEffect(() => {
    setIsDarkMode(darkModeFlag);
  }, [darkModeFlag]);

  // Fetch weather
  const fetchWeather = async (city: string) => {
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=imperial`,
      );
      const data = await res.json();
      if (res.ok) {
        const roundedData = {
          ...data,
          main: {
            ...data.main,
            temp: Math.round(data.main.temp),
          },
        };
        setWeather(roundedData);
        fetchForecast(city);
      } else {
        setWeather(null);
      }
    } catch (err) {
      console.error(err);
      setWeather(null);
    }
  };

  const fetchForecast = async (city: string) => {
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=imperial`,
      );
      const data = await res.json();
      if (!res.ok) return;

      const temps = data.list.slice(0, 5).map((item: any) => ({
        time: new Date(item.dt_txt).toLocaleTimeString("en-US", {
          hour: "numeric",
          hour12: true,
        }),
        temp: Math.round(item.main.temp),
      }));
      setForecast(temps);

      const days: Record<string, { temps: number[]; icon: string }> = {};
      data.list.forEach((item: any) => {
        const day = new Date(item.dt_txt).toLocaleDateString("en-US", {
          weekday: "short",
        });
        if (!days[day]) days[day] = { temps: [], icon: item.weather[0].icon };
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
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchWeather("San Francisco");
  }, []);

  const handleSearch = () => {
    if (!search.trim()) return;
    fetchWeather(search);
    setSearch("");
  };

  // Switch demo user dynamically
  const switchUser = async (userKey: keyof typeof demoUsers) => {
    const newUser = demoUsers[userKey];
    setSelectedUserKey(userKey);
    setCurrentUser(newUser);
    if (ldClient) await ldClient.identify(newUser);
  };

  if (!isReady) return <p>Loading flags...</p>;

  return (
    <div className={`app-container ${isDarkMode ? "dark-mode" : ""}`}>
      <header>
        My Weather App (User Region: {currentUser.region})
        <select
          value={selectedUserKey}
          onChange={(e) => switchUser(e.target.value as keyof typeof demoUsers)}
        >
          {Object.keys(demoUsers).map((key) => (
            <option key={key} value={key}>
              {key}
            </option>
          ))}
        </select>
      </header>

      <div className="search-box">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Enter city"
        />
        <button onClick={handleSearch}>Search</button>
      </div>

      <main>
        <section className="weather-section">
          {weather ? (
            <>
              <WeatherCard
                city={weather.name}
                icon={weather.weather[0].icon}
                temp={`${weather.main.temp}°F`}
                condition={weather.weather[0].description}
              />
              <section className="graph">
                <h3> Hourly Temperature Forecast</h3>
                <TempGraph data={forecast} />
              </section>
            </>
          ) : (
            <p>Loading weather...</p>
          )}
        </section>

        {detailedForecastFlag && (
          <section className="placeholder-section">
            {dailyForecast.map((day) => (
              <MiniWeatherCard key={day.day} {...day} />
            ))}
          </section>
        )}
      </main>

      {/* Dark mode button only for targeted users */}
      {darkModeFlag && (
        <button
          className="dark-toggle"
          onClick={() => {
            const newMode = !isDarkMode;
            setIsDarkMode(newMode);
            if (ldClient)
              ldClient.track("dark-mode-toggle", {
                mode: newMode ? "dark" : "light",
              });
          }}
        >
          {isDarkMode ? <FaSun color="black" /> : <FaMoon color="black" />}
        </button>
      )}
    </div>
  );
};

// Render App

createRoot(document.getElementById("root") as HTMLElement).render(
  <StrictMode>
    <LDProvider clientSideID="69a8cccec00e600a78491594" context={context}>
      <App />
    </LDProvider>
  </StrictMode>,
);

export default App;
