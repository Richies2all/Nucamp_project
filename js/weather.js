import "dotenv";
const apiKey = process.env.OPEN_WEATHER_API_KEY;
//const city = Järvenpää,FI; // Hardcoded city

// Function to display the weather

function displayWeather (data) {

const weather = data.weather?.[0];

    if (!data.main || !weather) {
        throw new Error("The weather response is missing expected data.");
    }

    const icon = document.createElement("img");
    icon.src = `https://openweathermap.org/img/wn/${weather.icon}@2x.png`;
    icon.alt = weather.description ? `${weather.description} icon`: "Current weather icon";
    icon.width = 50;
    icon.height = 50;

    document.querySelector("#weather-icon").replaceChildren(icon);

    document.querySelector("#weather-temp").textContent =
        `${data.name}, ${Math.round(data.main.temp)}\u00B0C`;

    document.querySelector("#weather-description").textContent =
        weather.description ?? "";

     //  Handle Detailed Information
    const detailsText = [
        `Feels like: ${Math.round(data.main.feels_like)}°C`,
        `Humidity: ${data.main.humidity}%`,
        `Wind: ${Math.round(data.wind?.speed ?? 0)} m/s`
    ].join(" · ");

    const detailsContainer = document.querySelector("#weather-details");
    detailsContainer.textContent = detailsText;
    
    // Hide details by default
    detailsContainer.classList.add("d-none");

    // Create the Toggle Button
    // Check if button already exists to prevent duplicates on refresh
    let toggleBtn = document.querySelector("#weather-toggle");
    if (!toggleBtn) {
        toggleBtn = document.createElement("button");
        toggleBtn.id = "weather-toggle";
        toggleBtn.className = "btn btn-sm btn-outline-light ms-2";
        toggleBtn.textContent = "Details ▾";
        
        // Add the click event to show/hide the details
        toggleBtn.onclick = () => {
            const isHidden = detailsContainer.classList.toggle("d-none");
            toggleBtn.textContent = isHidden ? "Details ▾" : "Hide ▴";
        };

        // Insert the button after the description
        document.querySelector("#weather-description").after(toggleBtn);
    }
}

/* For hardcoded city, you can use the following function to fetch weather data:

// Function to fetch the waether api

async function fetchWeather() { 
    if (!apiKey) {
        console.error("Weather API key is missing.");
        return;
    }

    const url =
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;

    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Weather request failed (${response.status}).`);
        }

        const data = await response.json();
        console.log("Weather response:", data);
        displayWeather(data);
    } catch (error) {
        console.error("Unable to load weather:", error);
    }
}

fetchWeather();
*/

// Fetch weather using geographical coordinates

async function fetchWeather(latitude, longitude) {
    const url =
        `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=metric`;

    try {
    const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Weather API error: ${response.status}`);
        } 
            const data = await response.json(); 
            displayWeather(data); 
    } catch (error) {
        console.error("Unable to load weather:", error); 
        document.querySelector("#weather-description").textContent = "Weather unavailable";
    }
}

// Automatically detect user's location

function getUserLocation() { 
if (!navigator.geolocation) {
        document.querySelector("#weather-description").textContent =
            "Geolocation is not supported.";
        return;
    }
    navigator.geolocation.getCurrentPosition(

        // Location successfully detected
        (position) => {

            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;

            console.log("Latitude:", latitude);
            console.log("Longitude:", longitude);

            fetchWeather(latitude, longitude);
        },

        // Location detection failed
        (error) => {

            console.error("Location error:", error.message);

            document.querySelector("#weather-description").textContent =
                "Location access unavailable.";
        },

        {
            enableHighAccuracy: false,
            timeout: 10000,
            maximumAge: 300000
        }
    );
}

// Start automatically when the page loads

document.addEventListener("DOMContentLoaded", () => {
    getUserLocation();
});

 