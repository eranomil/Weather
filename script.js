const API_KEY = "b67e9c150e80916e99585dd284b92663";
let map, marker;

/* Auto location */
window.onload = () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(pos => {
            loadByCoords(pos.coords.latitude, pos.coords.longitude);
        });
    }
};

/* Theme toggle */
themeToggle.onclick = () => {
    document.body.classList.toggle("light");
};

async function loadByCoords(lat, lon) {
    const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
    displayWeather(await res.json());
}

async function getWeather() {
    const city = cityInput.value;
    if (!city) return alert("Enter a city name");

    const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`);
    const data = await res.json();

    if (data.cod !== 200) return alert("City not found");
    displayWeather(data);
}

function displayWeather(data) {
    weatherCard.style.display = "block";

    cityName.innerText = data.name;
    description.innerText = data.weather[0].description;
    temperature.innerText = data.main.temp;
    humidity.innerText = data.main.humidity;
    wind.innerText = data.wind.speed;

    weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

    setEffect(data.weather[0].main.toLowerCase());
    loadMap(data.coord.lat, data.coord.lon);
    loadForecast(data.name);
}

function setEffect(type) {
    document.querySelectorAll(".weather-effect").forEach(e => e.style.display = "none");
    if (type.includes("rain")) document.querySelector(".rain").style.display = "block";
    if (type.includes("snow")) document.querySelector(".snow").style.display = "block";
    if (type.includes("cloud")) document.querySelector(".clouds").style.display = "block";
}

function loadMap(lat, lon) {
    if (!map) {
        map = L.map("map").setView([lat, lon], 8);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(map);
        marker = L.marker([lat, lon]).addTo(map);
    } else {
        map.setView([lat, lon], 8);
        marker.setLatLng([lat, lon]);
    }
}

async function loadForecast(city) {
    const res = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`);
    const data = await res.json();

    forecast.innerHTML = "";

    data.list
        .filter(item => item.dt_txt.includes("12:00:00"))
        .slice(0, 5)
        .forEach(day => {
            forecast.innerHTML += `
                <div>
                    <p>${new Date(day.dt_txt).toLocaleDateString()}</p>
                    <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png">
                    <p>${day.main.temp}°C</p>
                </div>
            `;
        });
}
