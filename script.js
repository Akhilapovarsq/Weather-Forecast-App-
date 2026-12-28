
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");

const weatherTypes = {
    0: ["Clear Sky", "☀️"],
    1: ["Mainly Clear", "🌤️"],
    2: ["Partly Cloudy", "⛅"],
    3: ["Overcast", "☁️"],
    45: ["Foggy", "🌫️"],
    48: ["Foggy", "🌫️"],
    51: ["Light Drizzle", "🌦️"],
    53: ["Drizzle", "🌦️"],
    55: ["Heavy Drizzle", "🌧️"],
    56: ["Freezing Drizzle", "🌧️"],
    57: ["Freezing Drizzle", "🌧️"],
    61: ["Light Rain", "🌧️"],
    63: ["Rain", "🌧️"],
    65: ["Heavy Rain", "⛈️"],
    66: ["Freezing Rain", "🌧️"],
    67: ["Heavy Freezing Rain", "🌧️"],
    71: ["Light Snow", "🌨️"],
    73: ["Snow", "❄️"],
    75: ["Heavy Snow", "❄️"],
    77: ["Snow Grains", "🌨️"],
    80: ["Rain Showers", "🌦️"],
    81: ["Rain Showers", "🌧️"],
    82: ["Heavy Showers", "⛈️"],
    85: ["Snow Showers", "🌨️"],
    86: ["Heavy Snow Showers", "❄️"],
    95: ["Thunderstorm", "⛈️"],
    96: ["Thunderstorm", "⛈️"],
    99: ["Thunderstorm", "⛈️"]
};

function getWeather(code) {
    return weatherTypes[code] || ["Unknown", "🌤️"];
}

async function getWeatherData(city) {
    if (!city.trim()) {
        message.textContent = "Please enter a city name!";
        return;
    }

    message.textContent = "Loading weather...";
    searchBtn.disabled = true;

    try {
        // Find city coordinates
        const geoURL =
            "https://geocoding-api.open-meteo.com/v1/search?" +
            new URLSearchParams({
                name: city,
                count: 1,
                language: "en",
                format: "json"
            });

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to search city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found! Try another city.");
        }

        const location = geoData.results[0];

        // Get weather forecast
        const weatherURL =
            "https://api.open-meteo.com/v1/forecast?" +
            new URLSearchParams({
                latitude: location.latitude,
                longitude: location.longitude,
                current: [
                    "temperature_2m",
                    "relative_humidity_2m",
                    "apparent_temperature",
                    "weather_code",
                    "wind_speed_10m"
                ].join(","),
                daily: [
                    "weather_code",
                    "temperature_2m_max",
                    "temperature_2m_min"
                ].join(","),
                timezone: "auto",
                forecast_days: 5
            });

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to get weather data.");
        }

        const data = await weatherResponse.json();

        displayWeather(location, data);
        message.textContent = "";

    } catch (error) {
        message.textContent = error.message;
    } finally {
        searchBtn.disabled = false;
    }
}

function displayWeather(location, data) {
    const current = data.current;
    const weather = getWeather(current.weather_code);

    document.getElementById("cityName").textContent =
        location.name;

    document.getElementById("country").textContent =
        [location.admin1, location.country]
            .filter(Boolean)
            .join(", ");

    document.getElementById("weatherIcon").textContent =
        weather[1];

    document.getElementById("temperature").textContent =
        Math.round(current.temperature_2m) + "°C";

    document.getElementById("condition").textContent =
        weather[0];

    document.getElementById("humidity").textContent =
        current.relative_humidity_2m + "%";

    document.getElementById("wind").textContent =
        current.wind_speed_10m + " km/h";

    document.getElementById("feels").textContent =
        Math.round(current.apparent_temperature) + "°C";

    displayForecast(data.daily);
}

function displayForecast(daily) {
    const forecastList = document.getElementById("forecastList");

    forecastList.innerHTML = "";

    daily.time.forEach((date, index) => {
        const weather = getWeather(daily.weather_code[index]);

        const item = document.createElement("div");
        item.className = "forecast-item";

        const day = document.createElement("h4");
        day.textContent = new Date(
            date + "T12:00:00"
        ).toLocaleDateString("en", {
            weekday: "short"
        });

        const icon = document.createElement("div");
        icon.className = "icon";
        icon.textContent = weather[1];

        const condition = document.createElement("p");
        condition.textContent = weather[0];

        const max = document.createElement("p");
        max.textContent =
            "Max: " + Math.round(daily.temperature_2m_max[index]) + "°C";

        const min = document.createElement("p");
        min.textContent =
            "Min: " + Math.round(daily.temperature_2m_min[index]) + "°C";

        item.append(day, icon, condition, max, min);
        forecastList.appendChild(item);
    });
}

searchBtn.addEventListener("click", () => {
    getWeatherData(cityInput.value);
});

cityInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        getWeatherData(cityInput.value);
    }
});

// Default city
getWeatherData("Hyderabad");
