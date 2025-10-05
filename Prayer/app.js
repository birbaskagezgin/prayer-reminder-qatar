const prayerTimesDiv = document.getElementById("prayer-times");
const countdownDiv = document.getElementById("countdown");
const locationDiv = document.getElementById("location");
const adhanAudio = document.getElementById("adhan");

let prayerTimes = {};
let prayerNames = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];

async function fetchPrayerTimes(lat = 25.286106, lon = 51.534817) {
  const res = await fetch(`https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lon}&method=9`);
  const data = await res.json();
  prayerTimes = data.data.timings;
  displayPrayerTimes();
  startCountdown();
}

function displayPrayerTimes() {
  prayerTimesDiv.innerHTML = "";
  prayerNames.forEach(name => {
    const div = document.createElement("div");
    div.className = "prayer";
    div.innerHTML = `<span>${name}</span><span>${prayerTimes[name]}</span>`;
    prayerTimesDiv.appendChild(div);
  });
}

// Countdown & notification
function startCountdown() {
  setInterval(() => {
    const now = new Date();
    let nextPrayer, nextTime;

    for (let name of prayerNames) {
      const [h, m] = prayerTimes[name].split(":").map(Number);
      let prayerDate = new Date();
      prayerDate.setHours(h);
      prayerDate.setMinutes(m);
      prayerDate.setSeconds(0);

      if (prayerDate > now) {
        nextPrayer = name;
        nextTime = prayerDate;
        break;
      }
    }

    if (!nextPrayer) {
      const [h, m] = prayerTimes["Fajr"].split(":").map(Number);
      nextPrayer = "Fajr";
      nextTime = new Date();
      nextTime.setDate(nextTime.getDate() + 1);
      nextTime.setHours(h);
      nextTime.setMinutes(m);
      nextTime.setSeconds(0);
    }

    const diff = nextTime - now;
    const hours = Math.floor(diff / 1000 / 60 / 60);
    const minutes = Math.floor((diff / 1000 / 60) % 60);
    const seconds = Math.floor((diff / 1000) % 60);
    countdownDiv.textContent = `Next: ${nextPrayer} in ${hours}h ${minutes}m ${seconds}s`;

    if (diff >= 0 && diff < 1000) {
      adhanAudio.play();
      if (Notification.permission === "granted") {
        new Notification(`${nextPrayer} time!`);
      }
    }
  }, 1000);
}

// Notification permission
if ("Notification" in window) Notification.requestPermission();

// Location
// Try to get location
if (navigator.geolocation) {
  navigator.geolocation.getCurrentPosition(
    pos => {
      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;
      locationDiv.textContent = `Your location detected`;
      fetchPrayerTimes(lat, lon);
    },
    err => {
      console.log("Geolocation failed, using default Doha:", err);
      locationDiv.textContent = `Using default Doha location`;
      fetchPrayerTimes(25.286106, 51.534817); // Doha fallback
    },
    { timeout: 5000 } // 5 seconds timeout
  );
} else {
  console.log("Geolocation not supported, using default Doha");
  locationDiv.textContent = `Geolocation not supported, using Doha`;
  fetchPrayerTimes(25.286106, 51.534817); // Doha fallback
}

