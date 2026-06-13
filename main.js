const apiKey = "1e3e8f230b6064d27976e41163a82b77";

const iconMap = {
  rain: "img/rain.png", clear: "img/sun.png", snow: "img/snow.png",
  clouds: "img/cloud.png", smoke: "img/cloud.png", mist: "img/mist.png",
  fog: "img/mist.png", haze: "img/haze.png", thunderstorm: "img/thunderstorm.png"
};
const pickIcon = (m) => iconMap[m.toLowerCase()] || "img/sun.png";

async function loadWeather(city) {
  try {
    const res = await fetch(`https://api.openweathermap.org/data/2.5/forecast?units=metric&q=${city}&appid=${apiKey}`);
    if (!res.ok) throw new Error("not found");
    const data = await res.json();

    document.getElementById("city-name").innerHTML = data.city.name;
    document.getElementById("metric").innerHTML = Math.floor(data.list[0].main.temp) + "°";
    document.querySelectorAll("#weather-main").forEach(el => el.innerHTML = data.list[0].weather[0].description);
    document.getElementById("humidity").innerHTML = Math.floor(data.list[0].main.humidity);
    document.getElementById("feels-like").innerHTML = Math.floor(data.list[0].main.feels_like);
    document.getElementById("temp-min-today").innerHTML = Math.floor(data.list[0].main.temp_min) + "°";
    document.getElementById("temp-max-today").innerHTML = Math.floor(data.list[0].main.temp_max) + "°";

    const ic = pickIcon(data.list[0].weather[0].main);
    document.querySelector(".weather-icon").src = ic;
    document.querySelector(".weather-icons").src = ic;

    // 6 day forecast (one entry per day at 12:00)
    const box = document.getElementById("future-forecast-box");
    box.innerHTML = "";
    const days = data.list.filter(x => x.dt_txt.includes("12:00:00")).slice(0, 6);
    days.forEach(d => {
      const date = new Date(d.dt * 1000);
      const day = date.toLocaleDateString("en", { weekday: "short" });
      box.innerHTML += `
        <div class="forecast-row">
          <span>${day}</span>
          <img src="${pickIcon(d.weather[0].main)}" />
          <span>${Math.floor(d.main.temp)}°</span>
        </div>`;
    });
  } catch (e) {
    document.getElementById("city-name").innerHTML = "Not Found";
  }
}

function init() {
  const saved = localStorage.getItem("customCity");
  if (saved) { loadWeather(saved); return; }

  navigator.geolocation.getCurrentPosition(async (pos) => {
    try {
      const r = await fetch(`https://api.openweathermap.org/geo/1.0/reverse?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&limit=1&appid=${apiKey}`);
      const u = await r.json();
      loadWeather(u[0].name);
    } catch { loadWeather("Karachi"); }
  }, () => loadWeather("Karachi"));
}
init();

// custom location modal
const modal = document.getElementById("locModal");
document.getElementById("setLocBtn").onclick = () => modal.classList.add("open");
document.getElementById("closeLoc").onclick = () => modal.classList.remove("open");
document.getElementById("saveLoc").onclick = () => {
  const v = document.getElementById("customLocInput").value.trim();
  if (v) { localStorage.setItem("customCity", v); loadWeather(v); modal.classList.remove("open"); }
};
document.getElementById("resetLoc").onclick = () => {
  localStorage.removeItem("customCity");
  modal.classList.remove("open");
  init();
};
