let allFilms = [];
let wishlist = [];
let currentHour = 12;
let currentMinute = 0;

document.addEventListener("DOMContentLoaded", () => {
  loadWishlist();
  loadTimeSettings();
  updateTheme();
  fetchAllFilms();
  displayWishlist();
  setupEventListeners();
});

function setupEventListeners() {
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      const page = item.getAttribute("data-page");
      switchPage(page);
    });
  });

  document
    .getElementById("save-time")
    .addEventListener("click", saveTimeSettings);

  document
    .getElementById("current-hour")
    .addEventListener("input", updateTimePreview);
  document
    .getElementById("current-minute")
    .addEventListener("input", updateTimePreview);
}

function switchPage(page) {
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.remove("active");
  });
  document.querySelector(`[data-page="${page}"]`).classList.add("active");

  document.querySelectorAll(".page").forEach((p) => {
    p.classList.remove("active");
  });
  document.getElementById(`${page}-page`).classList.add("active");
}

async function fetchAllFilms() {
  try {
    const response = await fetch("https://ghibliapi.vercel.app/films");
    allFilms = await response.json();
    displayAllFilms();
  } catch (error) {
    console.error("Error fetching films:", error);
    document.getElementById("all-films-container").innerHTML =
      '<div class="loading">Error loading films. Please try again later.</div>';
  }
}

function displayAllFilms() {
  const container = document.getElementById("all-films-container");

  if (allFilms.length === 0) {
    container.innerHTML = '<div class="loading">No films available.</div>';
    return;
  }

  container.innerHTML = allFilms
    .map((film) => {
      const inWishlist = wishlist.some((f) => f.id === film.id);
      return `
            <div class="film-card">
                <img src="${film.image}" alt="${
        film.title
      }" class="film-poster" onerror="this.src='https://via.placeholder.com/120x180?text=No+Image'">
                <div class="film-info">
                    <h2 class="film-title">${film.title}</h2>
                    <div class="film-meta">
                        <span class="film-director">${film.director}</span>
                        <span class="film-year">${film.release_date}</span>
                    </div>
                    <p class="film-description">${film.description}</p>
                    <div class="film-actions">
                        ${
                          inWishlist
                            ? `<button class="btn-remove-wishlist" onclick="removeFromWishlist('${film.id}')">❌ Remove from Wishlist</button>`
                            : `<button class="btn-add-wishlist" onclick="addToWishlist('${film.id}')">⭐ Add to Wishlist</button>`
                        }
                    </div>
                </div>
            </div>
        `;
    })
    .join("");
}

function loadWishlist() {
  const saved = localStorage.getItem("ghibliWishlist");
  if (saved) {
    wishlist = JSON.parse(saved);
  }
}

function saveWishlist() {
  localStorage.setItem("ghibliWishlist", JSON.stringify(wishlist));
}

function displayWishlist() {
  const container = document.getElementById("wishlist-container");
  const emptyState = document.getElementById("empty-state");

  if (wishlist.length === 0) {
    container.style.display = "none";
    emptyState.style.display = "block";
    return;
  }

  container.style.display = "grid";
  emptyState.style.display = "none";

  container.innerHTML = wishlist
    .map(
      (film) => `
        <div class="film-card">
            <img src="${film.image}" alt="${film.title}" class="film-poster" onerror="this.src='https://via.placeholder.com/120x180?text=No+Image'">
            <div class="film-info">
                <h2 class="film-title">${film.title}</h2>
                <div class="film-meta">
                    <span class="film-director">${film.director}</span>
                    <span class="film-year">${film.release_date}</span>
                </div>
                <p class="film-description">${film.description}</p>
                <div class="film-actions">
                    <button class="btn-remove-wishlist" onclick="removeFromWishlist('${film.id}')">❌ Remove from Wishlist</button>
                </div>
            </div>
        </div>
    `
    )
    .join("");
}

function addToWishlist(filmId) {
  const film = allFilms.find((f) => f.id === filmId);
  if (film && !wishlist.some((f) => f.id === filmId)) {
    wishlist.push(film);
    saveWishlist();
    displayWishlist();
    displayAllFilms();
    alert(`"${film.title}" berhasil ditambahkan ke wishlist!`);
  }
}

function removeFromWishlist(filmId) {
  const film = wishlist.find((f) => f.id === filmId);
  wishlist = wishlist.filter((f) => f.id !== filmId);
  saveWishlist();
  displayWishlist();
  displayAllFilms();
  if (film) {
    alert(`"${film.title}" berhasil dihapus dari wishlist!`);
  }
}

function loadTimeSettings() {
  const savedHour = localStorage.getItem("deviceHour");
  const savedMinute = localStorage.getItem("deviceMinute");

  if (savedHour !== null) {
    currentHour = parseInt(savedHour);
  } else {
    const now = new Date();
    currentHour = now.getHours();
  }

  if (savedMinute !== null) {
    currentMinute = parseInt(savedMinute);
  } else {
    const now = new Date();
    currentMinute = now.getMinutes();
  }

  document.getElementById("current-hour").value = currentHour;
  document.getElementById("current-minute").value = currentMinute;
}

function saveTimeSettings() {
  currentHour = parseInt(document.getElementById("current-hour").value);
  currentMinute = parseInt(document.getElementById("current-minute").value);

  localStorage.setItem("deviceHour", currentHour);
  localStorage.setItem("deviceMinute", currentMinute);

  updateTheme();

  alert("Pengaturan jam berhasil disimpan!");
}

function updateTimePreview() {
  const hour = parseInt(document.getElementById("current-hour").value);
  const minute = parseInt(document.getElementById("current-minute").value);

  if (hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59) {
    currentHour = hour;
    currentMinute = minute;
    updateTheme();
  }
}

function updateTheme() {
  const body = document.body;

  // Dark mode: 18:00 (6 PM) to 06:00 (6 AM)
  // Light mode: 06:00 (6 AM) to 18:00 (6 PM)
  if (currentHour >= 18 || currentHour < 6) {
    body.classList.remove("light-mode");
    body.classList.add("dark-mode");
  } else {
    body.classList.remove("dark-mode");
    body.classList.add("light-mode");
  }
}
