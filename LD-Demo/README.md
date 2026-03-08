# Weather Dashboard with LaunchDarkly Feature Flags

## Overview

This project is a **React-based weather dashboard** that demonstrates how feature flags and experiments can be used to safely release new functionality. The application retrieves weather data from the **OpenWeather API** and displays current conditions and forecast data. Feature rollout and experimentation are managed using **LaunchDarkly**.

---

# Features

## Current Weather Dashboard

Users can search for a city and view:

- Current temperature
- Weather condition and icon
- Hourly temperature forecast chart

Weather data is retrieved from the **OpenWeather API** and displayed in **Fahrenheit**.

---

# Feature Flag: Dark Mode

### Flag Key

```
darkMode
```

### Behavior

When enabled:

- A floating **dark mode toggle button** appears
- Users can switch between light and dark themes
- UI updates dynamically using React state

When disabled:

- The toggle button is hidden
- The interface remains in light mode

### Implementation

The flag is read using the LaunchDarkly React SDK:

```javascript
const flags = useFlags();
const darkModeFlag = flags?.darkMode ?? false;
```

The toggle button is conditionally rendered based on the flag value and user interactions are tracked using LaunchDarkly events.

---

# Experiment: Detailed Forecast

A new feature called **Detailed Forecast** is tested using LaunchDarkly experimentation.

### Experiment Flag

```
detailed-forecast
```

### Control Experience

Users see:

- Current weather card
- Hourly temperature forecast chart

### Treatment Experience

Users additionally see:

- A **5-day forecast panel**
- Daily high/low temperatures
- Weather icons for each day

The 5-day forecast is rendered only when the experiment flag is enabled:

```javascript
{
  detailedForecastFlag && (
    <section className="placeholder-section">...</section>
  );
}
```

This allows the new feature to be tested with real users before a full rollout.

---

# User Targeting and Demo Users

The app includes several **demo users** to demonstrate LaunchDarkly targeting and experiments.

Each user has attributes such as:

- user key
- email
- region
- location

Example:

```javascript
{
  key: "beta_user_1",
  region: "beta",
  location: "San Francisco"
}
```

Users can be switched via the dropdown menu in the application.

Regions used in the demo:

- beta
- us-east
- eu
- asia

The **beta region** is used for experimentation and early feature rollouts.

---

# Experiment Configuration in LaunchDarkly

The `detailed-forecast` experiment targets beta users.

Example targeting rule:

```
region == "beta"
```

Traffic split example:

```
50% control (flag = false)
50% treatment (flag = true)
```

This enables comparison of user behavior between the two experiences.

---

# Technology Stack

- React
- TypeScript
- LaunchDarkly React SDK
- Recharts (data visualization)
- OpenWeather API
- React Icons

---

# Running the Application

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The app will run locally and connect to LaunchDarkly using the configured client-side ID.

---

# Demonstration Flow

A typical demo includes:

1. Switching users via the dropdown
2. Demonstrating region-based targeting
3. Showing the Dark Mode feature flag
4. Comparing control vs treatment users in the Detailed Forecast experiment

This demonstrates:

- Feature flags
- Progressive rollout
- Experimentation
- User segmentation

---

# Graceful Fallback

If LaunchDarkly is unavailable, the application continues to function normally. Feature flags default to disabled, allowing the core weather dashboard to operate without experimental features.

---

# Possible Future Enhancements

- Engagement metrics for experiment analysis
- Improved chart interactivity
- Mobile responsive layout
- Persistent user preferences
- Additional weather visualizations
