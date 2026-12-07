let eventConfig = {
  titleEyebrow: "¡MIS 7 AÑOS!",
  name: "Cumple Temático Spider-Man",
  phrase: "¡Tu sentido arácnido te trajo hasta acá! Vení a celebrar conmigo una tarde llena de telarañas, aventuras y mucha diversión.",
  dateLabel: "Sábado 19 de diciembre de 2026",
  timeLabel: "A partir de las 14:00 hs",
  address: "Calle 359 N° 902, Ranelagh, Provincia de Buenos Aires",
  targetIso: "2026-12-19T14:00:00-03:00",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Calle+359+902,+Ranelagh,+Provincia+de+Buenos+Aires",
  giftSuggestions: [
    "Figura de acción de Spider-Man",
    "Set de bloques LEGO Marvel",
    "Lanzatelarañas o máscara electrónica de Spider-Man",
    "Remera o buzo de superhéroes",
    "Autos a control remoto o Hot Wheels",
    "Mochila o cartuchera temática",
    "Juegos de mesa infantiles",
    "Pelota de fútbol",
    "Cómics o libros de aventuras",
    "Kit de dibujo y marcadores"
  ],
  giftAlias: "latorrevic",
  giftAliasNote: "Si preferís colaborar con un regalo en conjunto, te dejo el alias: latorrevic",
  whatsappPhone: "5491128488571",
  whatsappMessage: "¡Hola! Confirmo asistencia al cumple el 19 de diciembre. ¡Nos vemos ahí! 🕸️🕷️",
  developerPhone: "5492214948539",
  developerMessage: "¡Hola! Me encantó la invitación digital de Spider-Man y me gustaría consultar para hacer una a medida y personalizada."
};

const BACKGROUND_TRANSITION_SECONDS = 6.0;
const TARGET_MUSIC_VOLUME = 0.65;
const SCROLL_STEP_PX = 260;

let countdownInterval = null;
let overlayCompleted = false;
let invitationStarted = false;
let secondVideoStarted = false;
let copyResetTimeout = null;
let revealRafId = null;
let elevatorRafId = null;
let isElevatorRunning = false;

let isAudioPlaying = false;
let audioFadeInterval = null;

function getMusicElement() {
  return document.getElementById("bg-music-loop");
}

function updateAudioButtonUI() {
  const audioBtn = document.getElementById("btn-audio");
  if (!audioBtn) return;

  const labelText = isAudioPlaying ? "Silenciar música" : "Activar música";
  audioBtn.classList.toggle("playing", isAudioPlaying);
  audioBtn.classList.toggle("muted", !isAudioPlaying);
  audioBtn.setAttribute("aria-pressed", String(isAudioPlaying));
  audioBtn.setAttribute("aria-label", labelText);
  audioBtn.setAttribute("title", labelText);
}

function clearAudioFade() {
  if (audioFadeInterval) {
    clearInterval(audioFadeInterval);
    audioFadeInterval = null;
  }
}

function fadeInMusicAudio(musicEl, targetVolume = TARGET_MUSIC_VOLUME, durationMs = 900) {
  if (!musicEl) return;
  clearAudioFade();
  musicEl.muted = false;
  musicEl.volume = 0;

  const steps = 18;
  const stepTime = durationMs / steps;
  const increment = targetVolume / steps;

  audioFadeInterval = setInterval(() => {
    const nextVol = Math.min(targetVolume, musicEl.volume + increment);
    musicEl.volume = nextVol;
    if (nextVol >= targetVolume) {
      clearAudioFade();
    }
  }, stepTime);
}

async function startMusicOnOpen() {
  const musicEl = getMusicElement();
  if (!musicEl) return;

  musicEl.loop = true;
  musicEl.muted = false;
  musicEl.volume = 0;

  try {
    await musicEl.play();
    isAudioPlaying = true;
    updateAudioButtonUI();
    fadeInMusicAudio(musicEl, TARGET_MUSIC_VOLUME, 900);
  } catch (err) {
    isAudioPlaying = false;
    updateAudioButtonUI();
  }
}

function toggleVideoAudio() {
  const musicEl = getMusicElement();
  if (!musicEl) return;

  if (isAudioPlaying && !musicEl.paused && !musicEl.muted) {
    clearAudioFade();
    musicEl.muted = true;
    musicEl.pause();
    isAudioPlaying = false;
    updateAudioButtonUI();
  } else {
    isAudioPlaying = true;
    updateAudioButtonUI();
    fadeInMusicAudio(musicEl, TARGET_MUSIC_VOLUME, 500);
    if (musicEl.paused) {
      musicEl.play().catch(() => {});
    }
  }
}

function revealCornerPhoto() {
  const badge = document.querySelector(".corner-photo-badge");
  if (badge) {
    badge.classList.add("is-visible");
  }
}

function stopElevatorAnimation(overlay) {
  if (elevatorRafId) {
    cancelAnimationFrame(elevatorRafId);
    elevatorRafId = null;
  }
  isElevatorRunning = false;
  if (overlay) {
    overlay.style.scrollBehavior = "";
  }
}

/* Actualiza la visibilidad de "DESLIZÁ HACIA ABAJO ↓" y "↑ SUBIR" según el scroll */
function syncScrollNavigationButtons() {
  const overlay = document.getElementById("sheet-overlay");
  const downBtn = document.getElementById("btn-scroll-down");
  const topBtn = document.getElementById("btn-scroll-top");

  if (!overlay || !downBtn || !topBtn) return;

  if (!overlayCompleted) {
    downBtn.classList.add("hidden");
    topBtn.classList.add("hidden");
    return;
  }

  const maxScrollTop = Math.max(0, overlay.scrollHeight - overlay.clientHeight);
  const isAtBottom = maxScrollTop <= 4 || overlay.scrollTop >= maxScrollTop - 16;

  downBtn.classList.toggle("hidden", isAtBottom);
  topBtn.classList.toggle("hidden", !isAtBottom || isElevatorRunning);
}

/* Desplaza hacia abajo de forma fluida al tocar "DESLIZÁ HACIA ABAJO ↓" */
function scrollOverlayDown() {
  const overlay = document.getElementById("sheet-overlay");
  if (!overlay) return;

  stopElevatorAnimation(overlay);
  const maxScrollTop = Math.max(0, overlay.scrollHeight - overlay.clientHeight);
  const nextTop = Math.min(maxScrollTop, overlay.scrollTop + SCROLL_STEP_PX);

  overlay.scrollTo({
    top: nextTop,
    behavior: "smooth"
  });
}

/* Sube como ascensor hasta arriba con desaceleración suave al tocar "↑ SUBIR" */
function scrollOverlayToTopElevator() {
  const overlay = document.getElementById("sheet-overlay");
  const topBtn = document.getElementById("btn-scroll-top");
  if (!overlay) return;

  stopElevatorAnimation(overlay);

  const startTop = overlay.scrollTop;
  if (startTop <= 1) {
    overlay.scrollTop = 0;
    syncScrollNavigationButtons();
    return;
  }

  if (topBtn) {
    topBtn.classList.add("hidden");
  }

  isElevatorRunning = true;
  overlay.style.scrollBehavior = "auto";

  const durationMs = Math.min(1250, Math.max(550, startTop * 0.42));
  const startTime = performance.now();

  function stepElevator(now) {
    const elapsed = now - startTime;
    const t = Math.min(1, elapsed / durationMs);
    const easeInOutCubic = t < 0.5
      ? 4 * t * t * t
      : 1 - Math.pow(-2 * t + 2, 3) / 2;

    overlay.scrollTop = Math.round(startTop * (1 - easeInOutCubic));

    if (t < 1) {
      elevatorRafId = requestAnimationFrame(stepElevator);
    } else {
      overlay.scrollTop = 0;
      stopElevatorAnimation(overlay);
      syncScrollNavigationButtons();
    }
  }

  elevatorRafId = requestAnimationFrame(stepElevator);
}

function switchToSecondVideo() {
  if (secondVideoStarted) return;
  secondVideoStarted = true;

  revealInteractiveControls();
  revealCornerPhoto();

  const video1 = document.getElementById("bg-video");
  const video2 = document.getElementById("bg-video-loop");

  if (video1) {
    video1.muted = true;
    video1.pause();
    video1.classList.add("hidden");
  }

  if (video2) {
    video2.muted = true;
    video2.loop = true;
    video2.currentTime = 0;
    video2.classList.add("is-background");
    video2.classList.remove("hidden");
    video2.play().catch(() => {});
  }
}

async function openDigitalInvitation() {
  if (invitationStarted) return;
  invitationStarted = true;

  const openBtn = document.getElementById("btn-open-invitation");
  const skipBtn = document.getElementById("btn-skip");
  const video = document.getElementById("bg-video");
  const video2 = document.getElementById("bg-video-loop");
  const musicEl = getMusicElement();

  if (openBtn) {
    openBtn.classList.add("is-hiding");
    setTimeout(() => {
      openBtn.classList.add("hidden");
    }, 450);
  }

  if (skipBtn && !overlayCompleted) {
    skipBtn.classList.remove("hidden");
  }

  if (video2) {
    video2.muted = true;
    video2.load();
  }

  if (musicEl) {
    musicEl.load();
    await startMusicOnOpen();
  }

  if (video) {
    video.muted = true;
    video.currentTime = 0;
    try {
      await video.play();
    } catch (e) {
      revealInteractiveControls();
    }

    if (revealRafId) cancelAnimationFrame(revealRafId);
    revealRafId = requestAnimationFrame(monitorVideoTimeline);
  }
}

function monitorVideoTimeline() {
  const video = document.getElementById("bg-video");
  if (!video || !invitationStarted || secondVideoStarted) return;

  if (!overlayCompleted && video.currentTime >= BACKGROUND_TRANSITION_SECONDS) {
    revealInteractiveControls();
  }

  if (video.duration && video.currentTime >= video.duration - 0.12) {
    switchToSecondVideo();
    return;
  }

  revealRafId = requestAnimationFrame(monitorVideoTimeline);
}

function revealInteractiveControls() {
  if (overlayCompleted) return;
  overlayCompleted = true;

  const video = document.getElementById("bg-video");
  const video2 = document.getElementById("bg-video-loop");
  const backdrop = document.getElementById("video-backdrop");
  const skipBtn = document.getElementById("btn-skip");
  const openBtn = document.getElementById("btn-open-invitation");
  const overlay = document.getElementById("sheet-overlay");

  if (video) video.classList.add("is-background");
  if (video2) video2.classList.add("is-background");
  if (backdrop) backdrop.classList.add("visible");
  if (openBtn) openBtn.classList.add("hidden");
  if (skipBtn) skipBtn.classList.add("hidden");
  if (overlay) {
    overlay.style.setProperty("--reveal-progress", "1");
    overlay.classList.add("interactive");
  }
  revealCornerPhoto();
  syncScrollNavigationButtons();
}

async function loadConfig() {
  try {
    const response = await fetch("data.json", { cache: "no-store" });
    if (response.ok) {
      const jsonData = await response.json();
      eventConfig = { ...eventConfig, ...jsonData };
    }
  } catch (err) {}
  renderEventData();
}

function buildGoogleCalendarUrl() {
  const start = "20261219T170000Z";
  const end = "20261219T210000Z";
  const title = encodeURIComponent("¡Mis 7 Años! — Fiesta Temática Spider-Man");
  const location = encodeURIComponent(eventConfig.address);
  const details = encodeURIComponent(eventConfig.phrase);
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${start}/${end}&details=${details}&location=${location}`;
}

function buildWhatsAppUrl() {
  const cleanPhone = String(eventConfig.whatsappPhone || "5491128488571").replace(/\D/g, "");
  const message = eventConfig.whatsappMessage || "¡Hola! Confirmo asistencia al cumple el 19 de diciembre. ¡Nos vemos ahí! 🕸️🕷️";
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

function buildDeveloperWhatsAppUrl() {
  const cleanPhone = String(eventConfig.developerPhone || "5492214948539").replace(/\D/g, "");
  const message = eventConfig.developerMessage || "¡Hola! Me encantó la invitación digital de Spider-Man y me gustaría consultar para hacer una a medida y personalizada.";
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

function renderGiftSuggestions() {
  const giftsList = document.getElementById("gifts-list");
  const aliasNoteEl = document.getElementById("gift-alias-note");

  if (giftsList) {
    giftsList.innerHTML = "";
    const items = Array.isArray(eventConfig.giftSuggestions) ? eventConfig.giftSuggestions : [];

    items.forEach((gift) => {
      const li = document.createElement("li");
      li.textContent = gift;
      giftsList.appendChild(li);
    });
  }

  if (aliasNoteEl) {
    const rawNote = eventConfig.giftAliasNote || "";
    const alias = eventConfig.giftAlias || "latorrevic";
    aliasNoteEl.textContent = "";

    if (rawNote.includes(alias)) {
      const parts = rawNote.split(alias);
      aliasNoteEl.appendChild(document.createTextNode(parts[0]));
      const strong = document.createElement("strong");
      strong.textContent = alias;
      aliasNoteEl.appendChild(strong);
      if (parts[1]) {
        aliasNoteEl.appendChild(document.createTextNode(parts[1]));
      }
    } else {
      aliasNoteEl.textContent = rawNote;
    }
  }
}

async function copyAliasToClipboard() {
  const alias = eventConfig.giftAlias || "latorrevic";
  const copyBtn = document.getElementById("btn-copy-alias");
  const copyLabel = document.getElementById("copy-alias-label");

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(alias);
    } else {
      const tempInput = document.createElement("textarea");
      tempInput.value = alias;
      tempInput.style.position = "fixed";
      tempInput.style.opacity = "0";
      document.body.appendChild(tempInput);
      tempInput.select();
      document.execCommand("copy");
      document.body.removeChild(tempInput);
    }

    if (copyBtn && copyLabel) {
      copyBtn.classList.add("copied");
      copyLabel.textContent = "Alias copiado ✓";

      if (copyResetTimeout) {
        clearTimeout(copyResetTimeout);
      }
      copyResetTimeout = setTimeout(() => {
        copyBtn.classList.remove("copied");
        copyLabel.textContent = "Copiar alias";
      }, 2200);
    }
  } catch (err) {
    if (copyLabel) {
      copyLabel.textContent = `Alias: ${alias}`;
    }
  }
}

function renderEventData() {
  const eyebrowEl = document.getElementById("eyebrow-text");
  if (eyebrowEl && eventConfig.titleEyebrow) {
    eyebrowEl.textContent = eventConfig.titleEyebrow;
  }
  document.getElementById("invitation-phrase").textContent = eventConfig.phrase;
  document.getElementById("event-date-text").textContent = eventConfig.dateLabel;
  document.getElementById("event-time-text").textContent = eventConfig.timeLabel;
  document.getElementById("event-address-text").textContent = eventConfig.address;
  document.getElementById("maps-link").href = eventConfig.mapsUrl;
  document.getElementById("calendar-link").href = buildGoogleCalendarUrl();
  document.getElementById("btn-whatsapp").href = buildWhatsAppUrl();

  const devLink = document.getElementById("btn-developer");
  if (devLink) {
    devLink.href = buildDeveloperWhatsAppUrl();
  }

  renderGiftSuggestions();
}

function showPanel(panelId, buttonEl) {
  const targetPanel = document.getElementById(panelId);
  if (!targetPanel || !buttonEl) return;

  const isAlreadyOpen = !targetPanel.classList.contains("hidden");
  const panels = document.querySelectorAll(".panel-content");
  const buttons = document.querySelectorAll("button.hero-btn");

  panels.forEach((p) => p.classList.add("hidden"));
  buttons.forEach((b) => {
    b.classList.remove("active-btn");
    b.setAttribute("aria-expanded", "false");
  });

  if (isAlreadyOpen) {
    requestAnimationFrame(syncScrollNavigationButtons);
    return;
  }

  targetPanel.classList.remove("hidden");
  buttonEl.classList.add("active-btn");
  buttonEl.setAttribute("aria-expanded", "true");

  if (panelId === "panel-contador") {
    startCountdown();
  }

  targetPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
  setTimeout(syncScrollNavigationButtons, 320);
}

function updateCountdown() {
  const targetTime = new Date(eventConfig.targetIso).getTime();
  const now = Date.now();
  const diff = Math.max(0, targetTime - now);

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  document.getElementById("days").textContent = String(days).padStart(2, "0");
  document.getElementById("hours").textContent = String(hours).padStart(2, "0");
  document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
  document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");
}

function startCountdown() {
  updateCountdown();
  if (countdownInterval) {
    clearInterval(countdownInterval);
  }
  countdownInterval = setInterval(updateCountdown, 1000);
}

document.addEventListener("DOMContentLoaded", () => {
  loadConfig();
  updateAudioButtonUI();

  const video = document.getElementById("bg-video");
  const video2 = document.getElementById("bg-video-loop");
  const musicEl = getMusicElement();
  const openBtn = document.getElementById("btn-open-invitation");
  const skipBtn = document.getElementById("btn-skip");
  const scrollDownBtn = document.getElementById("btn-scroll-down");
  const scrollTopBtn = document.getElementById("btn-scroll-top");
  const overlay = document.getElementById("sheet-overlay");
  const copyAliasBtn = document.getElementById("btn-copy-alias");
  const audioBtn = document.getElementById("btn-audio");

  if (video) {
    video.muted = true;
    video.pause();
    video.currentTime = 0;
    video.addEventListener("loadedmetadata", () => {
      if (!invitationStarted) {
        video.pause();
        video.currentTime = 0;
      }
    });
    video.addEventListener("ended", switchToSecondVideo);
  }

  if (video2) {
    video2.pause();
    video2.currentTime = 0;
    video2.muted = true;
  }

  if (musicEl) {
    musicEl.pause();
    musicEl.currentTime = 0;
    musicEl.volume = 0;
  }

  if (openBtn) openBtn.addEventListener("click", openDigitalInvitation);
  if (audioBtn) audioBtn.addEventListener("click", toggleVideoAudio);
  if (skipBtn) {
    skipBtn.addEventListener("click", () => {
      revealInteractiveControls();
    });
  }
  if (scrollDownBtn) scrollDownBtn.addEventListener("click", scrollOverlayDown);
  if (scrollTopBtn) {
    scrollTopBtn.addEventListener("click", scrollOverlayToTopElevator);
  }
  if (overlay) {
    overlay.addEventListener("scroll", () => {
      if (!isElevatorRunning) {
        syncScrollNavigationButtons();
      }
    }, { passive: true });
    overlay.addEventListener("wheel", () => {
      if (isElevatorRunning) {
        stopElevatorAnimation(overlay);
        syncScrollNavigationButtons();
      }
    }, { passive: true });
    overlay.addEventListener("touchstart", () => {
      if (isElevatorRunning) {
        stopElevatorAnimation(overlay);
        syncScrollNavigationButtons();
      }
    }, { passive: true });
  }
  window.addEventListener("resize", syncScrollNavigationButtons, { passive: true });
  if (copyAliasBtn) copyAliasBtn.addEventListener("click", copyAliasToClipboard);

  ["btn-fecha", "btn-lugar", "btn-contador", "btn-regalos"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("click", function () {
        const panelMap = {
          "btn-fecha": "panel-fecha",
          "btn-lugar": "panel-lugar",
          "btn-contador": "panel-contador",
          "btn-regalos": "panel-regalos"
        };
        showPanel(panelMap[id], this);
      });
    }
  });

  const frame = document.querySelector(".invitation-frame");
  if (frame) {
    frame.addEventListener("contextmenu", (e) => {
      e.preventDefault();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (
      (e.ctrlKey && ["s", "S", "u", "U"].includes(e.key)) ||
      e.key === "F12"
    ) {
      e.preventDefault();
    }
  });
});
