const apiKey = "1e3e8f230b6064d27976e41163a82b77";
const searchinput = document.querySelector(".searchinput");
const cityBox = document.getElementById("cityBox");
const messages = document.querySelector(".messages");
const addSection = document.getElementById("addSection");
const toggleBtn = document.getElementById("toggleAdd");

// date
const monthsName = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const d = new Date();
document.querySelector(".date").innerHTML = `${monthsName[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;

// toggle add panel
toggleBtn.onclick = () => addSection.classList.toggle("open");

const iconMap = {
  Rain: "img/rain.png", Clear: "img/sun.png", Snow: "img/snow.png",
  Clouds: "img/cloud.png", Smoke: "img/cloud.png", Mist: "img/mist.png",
  Fog: "img/mist.png", Haze: "img/haze.png", Thunderstorm: "img/thunderstorm.png"
};

// load saved cities
let cities = JSON.parse(localStorage.getItem("worldCities") || "[]");

function saveCities() {
  localStorage.setItem("worldCities", JSON.stringify(cities));
}

function setMessage(state) {
  messages.classList.remove("error", "added");
  if (state) messages.classList.add(state);
}

async function fetchCity(name) {
  const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?units=metric&q=${name}&appid=${apiKey}`);
  if (!res.ok) return null;
  return res.json();
}

async function renderAll() {
  cityBox.innerHTML = "";
  for (let i = 0; i < cities.length; i++) {
    const data = await fetchCity(cities[i]);
    if (!data) continue;
    const box = document.createElement("div");
    box.className = "weather-box";
    box.draggable = true;
    box.dataset.index = i;
    box.innerHTML = `
      <i class="fa-solid fa-grip-vertical drag-handle"></i>
      <div class="wb-info">
        <div class="city">${data.name}, ${data.sys.country}</div>
        <div class="temp">${Math.floor(data.main.temp)}°</div>
      </div>
      <div class="wb-icon"><img src="${iconMap[data.weather[0].main] || "img/sun.png"}" /></div>
      <button class="delete-btn" data-name="${cities[i]}" title="Remove"><i class="fa-solid fa-trash"></i></button>
    `;
    cityBox.appendChild(box);
  }
  attachEvents();
}

function attachEvents() {
  // delete
  cityBox.querySelectorAll(".delete-btn").forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const name = btn.dataset.name;
      cities = cities.filter(c => c !== name);
      saveCities();
      renderAll();
    };
  });

  // drag & drop
  let draggedEl = null;
  cityBox.querySelectorAll(".weather-box").forEach(box => {
    box.addEventListener("dragstart", () => {
      draggedEl = box;
      box.classList.add("dragging");
    });
    box.addEventListener("dragend", () => {
      box.classList.remove("dragging");
      cityBox.querySelectorAll(".weather-box").forEach(b => b.classList.remove("drag-over"));
      // rebuild order from DOM
      const newOrder = [...cityBox.querySelectorAll(".weather-box")].map(b => cities[+b.dataset.index]);
      cities = newOrder;
      saveCities();
      renderAll();
    });
    box.addEventListener("dragover", (e) => {
      e.preventDefault();
      box.classList.add("drag-over");
    });
    box.addEventListener("dragleave", () => box.classList.remove("drag-over"));
    box.addEventListener("drop", (e) => {
      e.preventDefault();
      if (draggedEl && draggedEl !== box) {
        const rect = box.getBoundingClientRect();
        const after = (e.clientY - rect.top) > rect.height / 2;
        cityBox.insertBefore(draggedEl, after ? box.nextSibling : box);
      }
    });
  });
}

// add new city
searchinput.addEventListener("keydown", async (e) => {
  if (e.key !== "Enter") return;
  const v = searchinput.value.trim();
  if (!v) return;
  const data = await fetchCity(v);
  if (!data) { setMessage("error"); return; }
  if (!cities.includes(data.name)) cities.push(data.name);
  saveCities();
  setMessage("added");
  searchinput.value = "";
  renderAll();
  setTimeout(() => setMessage(null), 1500);
});

renderAll();
