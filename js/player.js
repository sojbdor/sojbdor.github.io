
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
  let isPaused = true;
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
        icon.classList.toggle("is-playing", isActive && !isPaused);
      }

      if (isActive) {
        element.setAttribute("aria-current", "true");
      } else {
        element.removeAttribute("aria-current");
      }
    });
  }

  /* ------------------------------------------
     Lancer ou mettre en pause un morceau
     ------------------------------------------ */

  function playTrack(index) {
    if (!ready) return;
    if (!Number.isInteger(index)) return;
    if (index < 0 || index >= tracks.length) return;

    const sound = tracks[index];

    if (!sound || !sound.title) return;

    // Si on clique sur le morceau déjà sélectionné :
    // lecture = pause, pause = lecture.
    if (index === currentTrack) {
      widget.isPaused(function (paused) {
        if (paused) {
          widget.play();
        } else {
          widget.pause();
        }
      });
      return;
    }

    // Sinon, lancer le nouveau morceau.
    currentTrack = index;
    isPaused = false;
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

      // Identifier le morceau courant une fois la playlist chargée.
      widget.getCurrentSound(function (sound) {
        if (!sound) return;

        const index = tracks.findIndex(function (track) {
          return track && track.id === sound.id;
        });

        if (index !== -1) {
          currentTrack = index;

          widget.isPaused(function (paused) {
            isPaused = paused;
            updateActiveTrack();
          });
        }
      });
    });
  });

  /* ------------------------------------------
     Synchroniser la lecture avec SoundCloud
     ------------------------------------------ */

  widget.bind(SC.Widget.Events.PLAY, function () {
    isPaused = false;

    widget.getCurrentSound(function (sound) {
      if (!sound) return;

      const index = tracks.findIndex(function (track) {
        return track && track.id === sound.id;
      });

      if (index !== -1) {
        currentTrack = index;
      }

      updateActiveTrack();
    });
  });

  /* ------------------------------------------
     Synchroniser la pause avec SoundCloud
     ------------------------------------------ */

  widget.bind(SC.Widget.Events.PAUSE, function () {
    isPaused = true;
    updateActiveTrack();
  });

  /* ------------------------------------------
     Passer au morceau suivant à la fin
     ------------------------------------------ */

  widget.bind(SC.Widget.Events.FINISH, function () {
    isPaused = true;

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

    // Afficher une seule fois par session.
    if (!sessionStorage.getItem("newsletter-popup-shown")) {
      popup.showModal();
      sessionStorage.setItem("newsletter-popup-shown", "true");
    }

    // Fermer la pop-up.
    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        popup.close();
      });
    }

    // Fermer en cliquant à l'extérieur.
    popup.addEventListener("click", function (event) {
      if (event.target === popup) {
        popup.close();
      }
    });
  });
})();

/* ==================================================
   SUKKUBE — LIEN ACTIF DU MENU
   ================================================== */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    const getPage = function (path) {
      return path.split("/").pop() || "index.html";
    };

    const current = getPage(window.location.pathname);

    document
      .querySelectorAll(".menu > a:not(:first-child)")
      .forEach(function (link) {
        const page = getPage(new URL(link.href).pathname);

        if (page === current) {
          link.classList.add("active");
          link.setAttribute("aria-current", "page");
        }
      });
  });
})();
