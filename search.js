const apiKey = "1e3e8f230b6064d27976e41163a82b77";
const searchinput = document.querySelector(".searchinput");

const iconMap = {
  Rain: "img/rain.png", Clear: "img/sun.png", Snow: "img/snow.png",
  Clouds: "img/cloud.png", Smoke: "img/cloud.png", Mist: "img/mist.png",
  Fog: "img/mist.png", Haze: "img/haze.png", Thunderstorm: "img/thunderstorm.png"
};

async function search(query) {
  const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?units=metric&q=${query}&appid=${apiKey}`);
  const ret = document.querySelector(".return");
  const msg = document.querySelector(".message");
  const err = document.querySelector(".error-message");

  if (!res.ok) {
    ret.style.display = "none";
    msg.style.display = "none";
    err.style.display = "block";
    return;
  }
  const data = await res.json();
  ret.style.display = "block";
  msg.style.display = "none";
  err.style.display = "none";

  document.querySelector(".weather-img").src = iconMap[data.weather[0].main] || "img/sun.png";
  document.querySelector(".city-name").innerHTML = data.name;
  document.querySelector(".weather-temp").innerHTML = Math.floor(data.main.temp) + "°";
  document.querySelector(".wind").innerHTML = Math.floor(data.wind.speed) + " m/s";
  document.querySelector(".pressure").innerHTML = Math.floor(data.main.pressure) + " hPa";
  document.querySelector(".humidity").innerHTML = Math.floor(data.main.humidity) + "%";
  document.querySelector(".sunrise").innerHTML = new Date(data.sys.sunrise * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  document.querySelector(".sunset").innerHTML = new Date(data.sys.sunset * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

searchinput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && searchinput.value.trim()) search(searchinput.value.trim());
});
