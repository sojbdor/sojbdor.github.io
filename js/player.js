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
   SUKKUBE — FLUID COLOR MOUSE EFFECT
   Electric blue / Violet / Magenta / Cyan
   Optimized Canvas animation
   ================================================== */

(function () {
  "use strict";

  // Désactivation sur les appareils tactiles
  if (window.matchMedia("(hover: none), (pointer: coarse)").matches) {
    return;
  }

  // Éviter les doublons
  if (document.getElementById("sukkube-cursor-effect")) {
    return;
  }

  const canvas = document.createElement("canvas");
  canvas.id = "sukkube-cursor-effect";
  canvas.setAttribute("aria-hidden", "true");

  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d", {
    alpha: true
  });

  if (!ctx) {
    canvas.remove();
    return;
  }

  let width = 0;
  let height = 0;
  let dpr = 1;
  let animationId = null;
  let time = 0;
  let opacity = 0;
  let pageVisible = !document.hidden;

  const mouse = {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
    targetX: window.innerWidth / 2,
    targetY: window.innerHeight / 2,
    active: false
  };

  /* ------------------------------------------
     DIMENSIONS
     ------------------------------------------ */

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    canvas.style.width = width + "px";
    canvas.style.height = height + "px";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener("resize", resize, {
    passive: true
  });

  /* ------------------------------------------
     MOUVEMENT DE LA SOURIS
     ------------------------------------------ */

  window.addEventListener("pointermove", function (event) {
    if (event.pointerType !== "mouse") return;

    mouse.targetX = event.clientX;
    mouse.targetY = event.clientY;
    mouse.active = true;

    startAnimation();
  }, {
    passive: true
  });

  document.addEventListener("mouseleave", function () {
    mouse.active = false;
  });

  window.addEventListener("blur", function () {
    mouse.active = false;
  });

  window.addEventListener("focus", function () {
    if (!document.hidden) {
      startAnimation();
    }
  });

  document.addEventListener("visibilitychange", function () {
    pageVisible = !document.hidden;

    if (pageVisible) {
      startAnimation();
    } else {
      stopAnimation();
    }
  });

  /* ------------------------------------------
     HALO LIQUIDE
     ------------------------------------------ */

  function drawBlob(x, y, radius, rgb, intensity) {
    const gradient = ctx.createRadialGradient(
      x, y, 0,
      x, y, radius
    );

    gradient.addColorStop(
      0,
      "rgba(" + rgb + "," + intensity + ")"
    );

    gradient.addColorStop(
      0.22,
      "rgba(" + rgb + "," + (intensity * 0.55) + ")"
    );

    gradient.addColorStop(
      0.55,
      "rgba(" + rgb + "," + (intensity * 0.15) + ")"
    );

    gradient.addColorStop(
      1,
      "rgba(" + rgb + ",0)"
    );

    ctx.fillStyle = gradient;

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  /* ------------------------------------------
     ANIMATION
     ------------------------------------------ */

  function animate() {
    animationId = null;

    if (!pageVisible) return;

    ctx.clearRect(0, 0, width, height);

    // Mouvement fluide avec inertie
    mouse.x += (mouse.targetX - mouse.x) * 0.065;
    mouse.y += (mouse.targetY - mouse.y) * 0.065;

    // Apparition / disparition progressive
    opacity += ((mouse.active ? 1 : 0) - opacity) * 0.045;

    time += 0.012;

    const x = mouse.x;
    const y = mouse.y;

    const baseRadius = Math.min(width, height) * 0.42;

    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = opacity;

    // BLEU ÉLECTRIQUE
    drawBlob(
      x + Math.sin(time) * 65,
      y + Math.cos(time * 0.8) * 55,
      baseRadius,
      "20,55,255",
      0.16
    );

    // VIOLET
    drawBlob(
      x - 95 + Math.cos(time * 0.7) * 80,
      y + 75 + Math.sin(time) * 65,
      baseRadius * 0.85,
      "135,20,255",
      0.13
    );

    // MAGENTA
    drawBlob(
      x + 110 + Math.sin(time * 0.6) * 75,
      y - 70 + Math.cos(time * 0.9) * 70,
      baseRadius * 0.75,
      "255,15,110",
      0.10
    );

    // CYAN
    drawBlob(
      x + Math.cos(time * 0.8) * 130,
      y + Math.sin(time * 0.5) * 100,
      baseRadius * 0.65,
      "0,190,255",
      0.11
    );

    // HALO CENTRAL
    drawBlob(
      x,
      y,
      baseRadius * 0.42,
      "90,50,255",
      0.15
    );

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";

    // Continuer tant que le halo est visible
    if (
      mouse.active ||
      opacity > 0.005 ||
      Math.abs(mouse.targetX - mouse.x) > 0.5 ||
      Math.abs(mouse.targetY - mouse.y) > 0.5
    ) {
      animationId = requestAnimationFrame(animate);
    }
  }

  /* ------------------------------------------
     GESTION DES ANIMATIONS
     ------------------------------------------ */

  function startAnimation() {
    if (!pageVisible || animationId !== null) return;

    animationId = requestAnimationFrame(animate);
  }

  function stopAnimation() {
    if (animationId !== null) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }
  }

  /* ------------------------------------------
     INITIALISATION
     ------------------------------------------ */

  resize();

  startAnimation();

})();
