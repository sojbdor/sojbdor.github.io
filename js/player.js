 function anti_clic() {
      alert(
        "These photos are copyrighted by their respective owners. All rights reserved. Unauthorized use prohibited."
      );
      return false;
    }

/* ==================================================
   SUKKUBE — SOUNDCLOUD PLAYER
   ================================================== */

(function () {
  "use strict";

  const iframe = document.getElementById("soundcloud-player");
  const playlistElement = document.getElementById("playlist");

  // Le lecteur n'est pas présent sur cette page.
  if (!iframe || !playlistElement) {
    return;
  }

  // Vérifier que l'API SoundCloud est chargée.
  if (typeof SC === "undefined" || typeof SC.Widget !== "function") {
    console.error("SUKKUBE : l'API SoundCloud n'est pas chargée.");
    playlistElement.textContent = "SoundCloud indisponible.";
    return;
  }

  const widget = SC.Widget(iframe);

  let tracks = [];
  let currentTrack = -1;
  let ready = false;

  /* ------------------------------------------
     Afficher le morceau actif
     ------------------------------------------ */

  function updateActiveTrack() {
    const elements = playlistElement.querySelectorAll(".track");

    elements.forEach(function (element, index) {
      const icon = element.querySelector(".track-play");
      const isActive = index === currentTrack;

      element.classList.toggle("active", isActive);

      if (icon) {
        icon.textContent = isActive ? "▶" : "▷";
      }

      if (isActive) {
        element.setAttribute("aria-current", "true");
      } else {
        element.removeAttribute("aria-current");
      }
    });
  }

  /* ------------------------------------------
     Lancer un morceau
     ------------------------------------------ */

  function playTrack(index) {
    if (!ready) return;
    if (!Number.isInteger(index)) return;
    if (index < 0 || index >= tracks.length) return;

    const sound = tracks[index];

    // Ne pas lancer les entrées sans titre.
    if (!sound || !sound.title) return;

    currentTrack = index;
    updateActiveTrack();

    widget.skip(index);
    widget.play();
  }

  /* ------------------------------------------
     Construire la playlist
     ------------------------------------------ */

  function renderPlaylist() {
    playlistElement.replaceChildren();

    if (tracks.length === 0) {
      const message = document.createElement("div");
      message.className = "loading";
      message.textContent = "Aucun morceau disponible.";
      playlistElement.appendChild(message);
      return;
    }
      
      tracks.slice(0, 5).forEach(function (sound, index) {
      const track = document.createElement("div");
      track.className = "track";
      track.setAttribute("role", "button");
      track.setAttribute("tabindex", "0");

      const icon = document.createElement("span");
      icon.className = "track-play";
      icon.textContent = "▷";
      icon.setAttribute("aria-hidden", "true");

      const number = document.createElement("span");
      number.className = "track-number";
      number.textContent = String(index + 1).padStart(2, "0");
      number.setAttribute("aria-hidden", "true");

      const title = document.createElement("span");
      title.className = "track-title";
      title.textContent =
        sound && sound.title
          ? sound.title
          : "TRACK UNAVAILABLE";

      track.append(icon, number, title);

      if (sound && sound.title) {
        track.setAttribute("aria-label", "Play " + sound.title);

        track.addEventListener("click", function () {
          playTrack(index);
        });

        // Permet aussi la sélection au clavier.
        track.addEventListener("keydown", function (event) {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            playTrack(index);
          }
        });
      } else {
        track.classList.add("unknown");
        track.removeAttribute("tabindex");
        track.removeAttribute("role");
      }

      playlistElement.appendChild(track);
    });

    updateActiveTrack();
  }

  /* ------------------------------------------
     Initialisation du lecteur
     ------------------------------------------ */

  widget.bind(SC.Widget.Events.READY, function () {
    ready = true;

    playlistElement.textContent = "LOADING...";

    widget.getSounds(function (sounds) {
      tracks = Array.isArray(sounds) ? sounds : [];
      renderPlaylist();

      console.log(
        "SUKKUBE : " + tracks.length + " morceaux récupérés."
      );
    });

    // Si une lecture a déjà commencé, repérer le morceau.
    widget.getCurrentSound(function (sound) {
      if (!sound) return;

      const index = tracks.findIndex(function (track) {
        return track && track.id === sound.id;
      });

      if (index !== -1) {
        currentTrack = index;
        updateActiveTrack();
      }
    });
  });

  /* ------------------------------------------
     Synchroniser la sélection avec SoundCloud
     ------------------------------------------ */

  widget.bind(SC.Widget.Events.PLAY, function () {
    widget.getCurrentSound(function (sound) {
      if (!sound) return;

      const index = tracks.findIndex(function (track) {
        return track && track.id === sound.id;
      });

      if (index !== -1) {
        currentTrack = index;
        updateActiveTrack();
      }
    });
  });

  /* ------------------------------------------
     Passer au morceau suivant à la fin
     ------------------------------------------ */

  widget.bind(SC.Widget.Events.FINISH, function () {
    if (currentTrack >= 0 && currentTrack < tracks.length - 1) {
      playTrack(currentTrack + 1);
    } else {
      currentTrack = -1;
      updateActiveTrack();
    }
  });

})();

/* ==================================================
   SUKKUBE — NEWSLETTER POPUP
   ================================================== */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    const popup = document.getElementById("home-popup");
    const closeBtn = document.querySelector(".popup-close");

    if (!popup) return;

    // Afficher une seule fois par session
    if (!sessionStorage.getItem("newsletter-popup-shown")) {
      popup.showModal();
      sessionStorage.setItem("newsletter-popup-shown", "true");
    }

    // Fermer la pop-up
    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        popup.close();
      });
    }

    // Fermer en cliquant à l'extérieur
    popup.addEventListener("click", function (event) {
      if (event.target === popup) {
        popup.close();
      }
    });
  });
})();



/* ==================================================
   SUKKUBE — ALBUM DETAILS TOGGLE
   ================================================== */

document.addEventListener("DOMContentLoaded", function () {

  document.querySelectorAll(".album-toggle").forEach(button => {

    button.addEventListener("click", () => {

      const album = button.closest(".album");
      const details = album.querySelector(".album-details");

      if (!details) return;

      const isOpen = button.getAttribute("aria-expanded") === "true";

      button.setAttribute("aria-expanded", String(!isOpen));

      button.textContent = isOpen ? "+" : "−";

      button.setAttribute(
        "aria-label",
        isOpen ? "Afficher les informations" : "Masquer les informations"
      );

      details.hidden = isOpen;

    });

  });

});

/* ==================================================
   SUKKUBE — FLUID CURSOR ANIMATION
   ================================================== */

(function () {
  "use strict";

  const canvas = document.getElementById("cursor-fluid");

  if (!canvas) return;

  const ctx = canvas.getContext("2d");

  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = 1;

  const mouse = {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
    targetX: window.innerWidth / 2,
    targetY: window.innerHeight / 2,
    active: false
  };

  let opacity = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener("resize", resize);

  window.addEventListener("pointermove", function (event) {
    if (event.pointerType !== "mouse") return;

    mouse.targetX = event.clientX;
    mouse.targetY = event.clientY;
    mouse.active = true;
  });

  window.addEventListener("pointerleave", function () {
    mouse.active = false;
  });

  function drawBlob(x, y, radius, color) {
    const gradient = ctx.createRadialGradient(
      x, y, 0,
      x, y, radius
    );

    gradient.addColorStop(0, color);
    gradient.addColorStop(0.35, color.replace(/[\d.]+\)$/, "0.07)"));
    gradient.addColorStop(1, "rgba(0,0,0,0)");

    ctx.fillStyle = gradient;

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  let time = 0;

  function animate() {
    ctx.clearRect(0, 0, width, height);

    mouse.x += (mouse.targetX - mouse.x) * 0.055;
    mouse.y += (mouse.targetY - mouse.y) * 0.055;

    opacity += ((mouse.active ? 1 : 0.25) - opacity) * 0.025;

    time += 0.008;

    const x = mouse.x;
    const y = mouse.y;

    const radius = Math.min(width, height) * 0.32;

    ctx.globalAlpha = opacity;
    ctx.globalCompositeOperation = "screen";

    // Electric blue
    drawBlob(
      x + Math.sin(time) * 65,
      y + Math.cos(time * 0.8) * 55,
      radius,
      "rgba(15, 55, 255, 0.20)"
    );

    // Violet
    drawBlob(
      x - 100 + Math.cos(time * 0.7) * 75,
      y + 80 + Math.sin(time) * 60,
      radius * 0.85,
      "rgba(135, 20, 255, 0.16)"
    );

    // Magenta
    drawBlob(
      x + 110 + Math.sin(time * 0.6) * 70,
      y - 70 + Math.cos(time * 0.9) * 65,
      radius * 0.7,
      "rgba(255, 15, 100, 0.13)"
    );

    // Acid blue / cyan
    drawBlob(
      x + Math.cos(time) * 120,
      y + Math.sin(time * 0.5) * 100,
      radius * 0.55,
      "rgba(0, 180, 255, 0.12)"
    );

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";

    requestAnimationFrame(animate);
  }

  resize();
  animate();

})();


