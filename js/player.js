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
   SUKKUBE — ABSTRACT FLUID CURSOR
   Organic ink / Deep blue / Cyan / Subtle violet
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

  const ctx = canvas.getContext("2d", { alpha: true });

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

  // Plusieurs points pour créer une traînée organique
  const trail = Array.from({ length: 8 }, function () {
    return {
      x: mouse.x,
      y: mouse.y
    };
  });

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
     SOURIS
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
    if (!document.hidden) startAnimation();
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
     MATIÈRE ORGANIQUE
     ------------------------------------------ */

  function drawInk(x, y, radius, color, intensity, scaleX, scaleY, angle) {
    ctx.save();

    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scaleX, scaleY);

    const gradient = ctx.createRadialGradient(
      0, 0, 0,
      0, 0, radius
    );

    gradient.addColorStop(
      0,
      "rgba(" + color + "," + intensity + ")"
    );

    gradient.addColorStop(
      0.28,
      "rgba(" + color + "," + (intensity * 0.65) + ")"
    );

    gradient.addColorStop(
      0.62,
      "rgba(" + color + "," + (intensity * 0.18) + ")"
    );

    gradient.addColorStop(
      1,
      "rgba(" + color + ",0)"
    );

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  /* ------------------------------------------
     ANIMATION FLUIDE
     ------------------------------------------ */

  function animate() {
    animationId = null;

    if (!pageVisible) return;

    ctx.clearRect(0, 0, width, height);

    // Inertie du curseur
    mouse.x += (mouse.targetX - mouse.x) * 0.045;
    mouse.y += (mouse.targetY - mouse.y) * 0.045;

    // Suivi progressif des points de matière
    trail[0].x += (mouse.x - trail[0].x) * 0.16;
    trail[0].y += (mouse.y - trail[0].y) * 0.16;

    for (let i = 1; i < trail.length; i++) {
      trail[i].x += (trail[i - 1].x - trail[i].x) * 0.13;
      trail[i].y += (trail[i - 1].y - trail[i].y) * 0.13;
    }

    // Apparition et disparition douces
    opacity += ((mouse.active ? 1 : 0) - opacity) * 0.035;

    time += 0.008;

    const radius = Math.min(width, height) * 0.29;

    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = opacity;

    // Traînée d'encre bleue
    trail.forEach(function (point, index) {
      const fade = 1 - index / trail.length;

      drawInk(
        point.x,
        point.y,
        radius * (0.72 + fade * 0.22),
        "15,65,220",
        0.075 * fade,
        1.35 + Math.sin(time + index) * 0.12,
        0.78 + Math.cos(time * 0.8 + index) * 0.12,
        Math.sin(time + index * 0.3) * 0.35
      );
    });

    // Nappe cyan, légèrement décalée
    drawInk(
      mouse.x + Math.sin(time * 0.7) * 75,
      mouse.y + Math.cos(time * 0.6) * 55,
      radius * 0.9,
      "0,170,210",
      0.075,
      1.55,
      0.72,
      Math.sin(time) * 0.4
    );

    // Profondeur violette très discrète
    drawInk(
      mouse.x - 65 + Math.cos(time * 0.5) * 45,
      mouse.y + 45 + Math.sin(time * 0.7) * 55,
      radius * 0.82,
      "95,55,190",
      0.045,
      1.3,
      0.85,
      -0.3
    );

    // Noyau bleu profond
    drawInk(
      mouse.x,
      mouse.y,
      radius * 0.58,
      "25,85,255",
      0.065,
      1.15,
      0.9,
      time * 0.15
    );

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";

    // Continuer tant que la matière est visible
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
     GESTION DE L'ANIMATION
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
