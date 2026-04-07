gsap.registerPlugin(ScrollTrigger);

const openInvitationButton = document.getElementById("openInvitation");
const openingScreen = document.getElementById("openingScreen");
const openingSpotlight = document.getElementById("openingSpotlight");
const music = document.getElementById("weddingMusic");
const musicToggle = document.getElementById("musicToggle");
const musicLabel = document.getElementById("musicLabel");
const revealItems = document.querySelectorAll(".reveal-up");
const wishForm = document.getElementById("wishForm");
const wishList = document.getElementById("wishList");
const wishFeedback = document.getElementById("wishFeedback");
const copyGiftButton = document.getElementById("copyGiftText");

const weddingDate = new Date("2026-06-16T07:00:00+07:00").getTime();
const wishesEndpoint = "/api/wishes";

function setMusicState(isPlaying) {
  musicLabel.textContent = isPlaying ? "Musik On" : "Musik Off";
  musicToggle.classList.toggle("is-playing", isPlaying);
}

async function playMusic() {
  try {
    await music.play();
    setMusicState(true);
  } catch (error) {
    setMusicState(false);
  }
}

function pauseMusic() {
  music.pause();
  setMusicState(false);
}

function openInvitation() {
  playMusic();
  document.body.style.overflow = "auto";

  gsap.to(openingScreen, {
    opacity: 0,
    duration: 1.1,
    ease: "power2.out",
    onComplete: () => {
      openingScreen.style.display = "none";
    }
  });
}

function setupOpeningHoverEffects() {
  const openingCard = document.querySelector(".opening-card");

  if (!openingScreen || !openingCard || window.matchMedia("(pointer: coarse)").matches) {
    return;
  }

  openingScreen.addEventListener("pointermove", (event) => {
    const screenRect = openingScreen.getBoundingClientRect();
    const cardRect = openingCard.getBoundingClientRect();

    const screenX = ((event.clientX - screenRect.left) / screenRect.width) * 100;
    const screenY = ((event.clientY - screenRect.top) / screenRect.height) * 100;
    const cardX = ((event.clientX - cardRect.left) / cardRect.width) * 100;
    const cardY = ((event.clientY - cardRect.top) / cardRect.height) * 100;

    const rotateY = ((event.clientX - (cardRect.left + cardRect.width / 2)) / cardRect.width) * 10;
    const rotateX = -((event.clientY - (cardRect.top + cardRect.height / 2)) / cardRect.height) * 10;

    openingSpotlight.style.setProperty("--spot-x", `${screenX}%`);
    openingSpotlight.style.setProperty("--spot-y", `${screenY}%`);
    openingCard.style.setProperty("--card-glow-x", `${cardX}%`);
    openingCard.style.setProperty("--card-glow-y", `${cardY}%`);
    openingCard.style.setProperty("--card-rotate-x", `${rotateX}deg`);
    openingCard.style.setProperty("--card-rotate-y", `${rotateY}deg`);
  });

  openingScreen.addEventListener("pointerleave", () => {
    openingCard.style.setProperty("--card-rotate-x", "0deg");
    openingCard.style.setProperty("--card-rotate-y", "0deg");
    openingCard.style.setProperty("--card-glow-x", "50%");
    openingCard.style.setProperty("--card-glow-y", "50%");
    openingSpotlight.style.setProperty("--spot-x", "50%");
    openingSpotlight.style.setProperty("--spot-y", "50%");
  });
}

function updateCountdown() {
  const now = Date.now();
  const distance = weddingDate - now;

  if (distance <= 0) {
    document.getElementById("days").textContent = "00";
    document.getElementById("hours").textContent = "00";
    document.getElementById("minutes").textContent = "00";
    document.getElementById("seconds").textContent = "00";
    return;
  }

  const days = Math.floor(distance / (1000 * 60 * 60 * 24));
  const hours = Math.floor((distance / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((distance / (1000 * 60)) % 60);
  const seconds = Math.floor((distance / 1000) % 60);

  document.getElementById("days").textContent = String(days).padStart(2, "0");
  document.getElementById("hours").textContent = String(hours).padStart(2, "0");
  document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
  document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");
}

function setupAnimations() {
  revealItems.forEach((item) => {
    gsap.to(item, {
      opacity: 1,
      y: 0,
      duration: 1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: item,
        start: "top 85%"
      }
    });
  });

  gsap.to(".hero-content", {
    y: 30,
    ease: "none",
    scrollTrigger: {
      trigger: ".hero-section",
      start: "top top",
      end: "bottom top",
      scrub: true
    }
  });

  gsap.to(".hero-overlay", {
    opacity: 0.5,
    ease: "none",
    scrollTrigger: {
      trigger: ".hero-section",
      start: "top top",
      end: "bottom top",
      scrub: true
    }
  });
}

function createWishElement({ name, message }) {
  const item = document.createElement("article");
  item.className = "wish-item";
  const title = document.createElement("h3");
  const body = document.createElement("p");

  title.textContent = name;
  body.textContent = message;

  item.append(title, body);
  return item;
}

function renderWishes(wishes) {
  wishList.innerHTML = "";

  wishes.forEach((wish) => {
    wishList.append(createWishElement(wish));
  });
}

async function loadWishes() {
  try {
    const response = await fetch(wishesEndpoint, { cache: "no-store" });

    if (!response.ok) {
      throw new Error("Ucapan belum tersedia dari server.");
    }

    const data = await response.json();
    renderWishes(Array.isArray(data.wishes) ? data.wishes : []);
  } catch (error) {
    wishFeedback.textContent = "Live Server saja tidak cukup untuk simpan pesan. Jalankan `node server.js`, lalu buka http://localhost:3000.";
  }
}

openInvitationButton.addEventListener("click", openInvitation);

musicToggle.addEventListener("click", async () => {
  if (music.paused) {
    await playMusic();
  } else {
    pauseMusic();
  }
});

if (copyGiftButton) {
  copyGiftButton.addEventListener("click", async () => {
    const textToCopy = copyGiftButton.dataset.copy || "";

    try {
      await navigator.clipboard.writeText(textToCopy);
      copyGiftButton.textContent = "Berhasil Disalin";

      setTimeout(() => {
        copyGiftButton.textContent = "Salin Nama Penerima";
      }, 1800);
    } catch (error) {
      copyGiftButton.textContent = "Gagal Menyalin";

      setTimeout(() => {
        copyGiftButton.textContent = "Salin Nama Penerima";
      }, 1800);
    }
  });
}

wishForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const name = document.getElementById("wishName").value.trim();
  const message = document.getElementById("wishMessage").value.trim();

  if (!name || !message) {
    return;
  }

  wishFeedback.textContent = "Menyimpan ucapan...";

  try {
    const response = await fetch(wishesEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ name, message })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || "Gagal menyimpan ucapan. Jalankan lewat http://localhost:3000.");
    }

    const savedWish = await response.json();
    wishList.prepend(createWishElement(savedWish));
    wishForm.reset();
    wishFeedback.textContent = "Ucapan berhasil disimpan.";
  } catch (error) {
    wishFeedback.textContent = error.message || "Live Server tidak bisa menulis ke data.json tanpa backend.";
  }
});

document.body.style.overflow = "hidden";
updateCountdown();
setInterval(updateCountdown, 1000);
setupAnimations();
setupOpeningHoverEffects();
loadWishes();
