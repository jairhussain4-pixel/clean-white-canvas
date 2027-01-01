/* Self-contained HTML5 VSL player. Replaces the cloned VTurb smartplayer. */
(function (w, d) {
  "use strict";
  var BASE = w.ANGELES_BASE_PATH || "/angeles";
  var script = d.currentScript;
  var playerId = "";
  try {
    playerId = new URL(script && script.src ? script.src : "", w.location.href).searchParams.get("id") || "";
  } catch (e) {}
  if (!playerId) return;

  var STYLE_ID = "angeles-player-style";
  if (!d.getElementById(STYLE_ID)) {
    var style = d.createElement("style");
    style.id = STYLE_ID;
    style.textContent =
      ".angeles-player{position:relative;width:100%;max-width:400px;margin:0 auto;background:#000;overflow:hidden}" +
      ".video-p2-section .angeles-player{width:min(400px,calc((100vh - 280px) * 9 / 16));max-width:400px}" +
      ".angeles-player video{display:block;width:100%;height:auto;background:#000}" +
      ".video-p2-section [id^='vid-']{display:flex;flex-direction:column;align-items:center;width:100%;max-width:400px}" +
      ".angeles-unmute,.angeles-resume{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:rgba(0,0,0,.45);color:#fff;text-align:center;padding:24px;cursor:pointer;z-index:3;-webkit-tap-highlight-color:transparent}" +
      ".angeles-unmute strong,.angeles-resume strong{font:700 22px/1.3 Sora,Inter,sans-serif}" +
      ".angeles-unmute span,.angeles-resume button{font:600 16px/1.3 Sora,Inter,sans-serif}" +
      ".angeles-unmute-btn{display:inline-flex;align-items:center;justify-content:center;min-width:220px;margin-top:4px;padding:12px 22px;border-radius:999px;background:#deb12c;color:#111;font:700 18px/1.2 Sora,Inter,sans-serif}" +
      ".angeles-resume button{border:0;border-radius:999px;padding:10px 18px;background:#deb12c;color:#111;cursor:pointer}" +
      ".angeles-fakebar{position:absolute;left:0;right:0;bottom:0;height:10px;background:rgba(255,255,255,.18);z-index:2}" +
      ".angeles-fakebar>i{display:block;height:100%;width:0;background:#deb12c}" +
      ".personalized-video-container,.personalized-video-container-p2,.video-p2-section>div{flex-direction:column;align-items:center}" +
      ".angeles-cta{display:none;flex-direction:column;gap:14px;align-items:stretch;width:100%;max-width:400px;margin:18px auto 28px;padding:0 4px;box-sizing:border-box}" +
      ".angeles-cta.is-visible{display:flex}" +
      ".angeles-offer{width:100%;padding:18px 16px 16px;border-radius:16px;background:rgba(7,14,36,.78);border:1px solid rgba(255,255,255,.16);box-shadow:0 10px 28px rgba(0,0,0,.28);text-align:center;color:#fff;box-sizing:border-box}" +
      ".angeles-offer-name{margin:0 0 8px;font:700 20px/1.3 Sora,Inter,sans-serif;color:#fff}" +
      ".angeles-offer-price{margin:0;font:800 32px/1.15 Inter,Sora,sans-serif;color:#fff}" +
      ".angeles-offer-note{margin:6px 0 14px;font:500 14px/1.35 Inter,Sora,sans-serif;color:#d5e4ff}" +
      ".angeles-cta a{display:flex;align-items:center;justify-content:center;width:100%;min-height:54px;padding:14px 20px;border-radius:38px;background:#22c830;color:#fff;font:700 20px/1.2 Inter,Sora,sans-serif;text-decoration:none;animation:angeles-pulse 1.2s infinite;box-sizing:border-box}" +
      "@media (max-width:420px){.angeles-offer-name{font-size:18px}.angeles-offer-price{font-size:28px}.angeles-cta a{font-size:18px}}" +
      "@keyframes angeles-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.04)}}";
    d.head.appendChild(style);
  }

  function videoUrl(file) {
    if (typeof w.angelesVideoUrl === "function") return w.angelesVideoUrl(file);
    return "https://VIDEO_BASE_PLACEHOLDER/" + file;
  }

  function storageKey(id) {
    return "angeles_resume_" + id;
  }

  function showEmailWall() {
    var modal = d.getElementById("email-optin-modal");
    if (!modal) return;
    modal.classList.remove("parte2-hidden");
    modal.style.display = "flex";
  }

  function emitEnded() {
    d.dispatchEvent(new Event("smartplayer:ended"));
    try {
      w.postMessage(JSON.stringify({ type: "vturb:video-ended", event: "ended" }), "*");
    } catch (e) {}
    w.smartplayer = w.smartplayer || {};
    if (typeof w.smartplayer._ended === "function") w.smartplayer._ended();
    w.smartplayer.on = function (name, cb) {
      if (name === "ended") w.smartplayer._ended = cb;
    };
  }

  function mount(config) {
    var host = d.getElementById("vid-" + config.id);
    if (!host) return;
    host.innerHTML = "";
    host.style.cssText = "display:block;margin:0 auto;width:100%;max-width:400px;";

    var wrap = d.createElement("div");
    wrap.className = "angeles-player";
    var video = d.createElement("video");
    video.playsInline = true;
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");
    video.preload = "auto";
    video.muted = true;
    video.defaultMuted = true;
    video.autoplay = true;
    video.controls = false;
    video.poster = config.poster;
    video.src = videoUrl(config.file);
    video.setAttribute("muted", "");
    video.setAttribute("controlslist", "nodownload nofullscreen noremoteplayback");

    var bar = d.createElement("div");
    bar.className = "angeles-fakebar";
    var barFill = d.createElement("i");
    barFill.style.background = config.fakeBarColor || "#deb12c";
    bar.appendChild(barFill);

    var unmute = d.createElement("div");
    unmute.className = "angeles-unmute";
    unmute.setAttribute("role", "button");
    unmute.setAttribute("tabindex", "0");
    unmute.innerHTML =
      "<strong>Tu vídeo ya ha comenzado.</strong><span>Toca para escuchar desde el principio</span><span class='angeles-unmute-btn'>Activar sonido</span>";

    var resume = d.createElement("div");
    resume.className = "angeles-resume";
    resume.style.display = "none";
    resume.innerHTML =
      "<strong>" +
      (config.resumeTitle || "¿Ya has empezado a ver este vídeo?") +
      "</strong><button type='button' data-resume='continue'>" +
      (config.resumePlay || "¿Seguir mirando?") +
      "</button><button type='button' data-resume='restart'>" +
      (config.resumeReplay || "¿Ver desde el principio?") +
      "</button>";

    wrap.appendChild(video);
    wrap.appendChild(bar);
    wrap.appendChild(unmute);
    wrap.appendChild(resume);
    host.appendChild(wrap);

    var cta = null;
    if (config.kind === "vsl2") {
      cta = d.createElement("div");
      cta.className = "angeles-cta";
      cta.id = "angeles-cta-" + config.id;
      var offers =
        (w.ANGELES_OFFERS && w.ANGELES_OFFERS.vsl2) ||
        [
          {
            kind: "vsl2",
            name: "Mapa del Ángel de la Guarda",
            price: (w.ANGELES_PRICES && w.ANGELES_PRICES.vsl2) || 27,
            billing: "Pago único",
            cta: "Comprar ahora",
          },
        ];
      for (var i = 0; i < offers.length; i++) {
        var plan = offers[i] || {};
        var kind = plan.kind || "vsl2";
        var card = d.createElement("article");
        card.className = "angeles-offer";
        var name = d.createElement("h3");
        name.className = "angeles-offer-name";
        name.textContent = plan.name || "Mapa del Ángel de la Guarda";
        var price = d.createElement("p");
        price.className = "angeles-offer-price";
        var amount = plan.price != null ? plan.price : (w.ANGELES_PRICES && w.ANGELES_PRICES[kind]) || 27;
        price.textContent = "$" + amount;
        var note = d.createElement("p");
        note.className = "angeles-offer-note";
        note.textContent = plan.billing || "Pago único";
        var a = d.createElement("a");
        a.href = typeof w.angelesCheckoutUrl === "function" ? w.angelesCheckoutUrl(kind) : "#";
        a.target = "_blank";
        a.rel = "noopener";
        a.textContent = plan.cta || "Comprar ahora";
        a.setAttribute("data-angeles-checkout", kind);
        card.appendChild(name);
        card.appendChild(price);
        card.appendChild(note);
        card.appendChild(a);
        cta.appendChild(card);
      }
      // Keep the offer in the same column as the VSL. The cloned page uses a flex row
      // around the player, so a sibling CTA would sit beside the video on desktop.
      host.appendChild(cta);
      if (host.parentNode && host.parentNode.style) {
        host.parentNode.style.display = "flex";
        host.parentNode.style.flexDirection = "column";
        host.parentNode.style.alignItems = "center";
      }
    }

    var maxTime = 0;
    var pitched = false;
    var unmuted = false;
    var saved = 0;
    try {
      saved = Number(w.localStorage.getItem(storageKey(config.id)) || 0) || 0;
    } catch (e) {}

    function revealPitch() {
      if (pitched) return;
      pitched = true;
      if (config.kind === "vsl1") showEmailWall();
      if (cta) cta.classList.add("is-visible");
    }

    function playMuted() {
      video.muted = true;
      video.defaultMuted = true;
      video.setAttribute("muted", "");
      var play = video.play();
      if (play && play.catch) play.catch(function () {});
    }

    function unlockSound(restart) {
      unmuted = true;
      unmute.style.display = "none";
      resume.style.display = "none";
      if (restart) {
        try {
          video.currentTime = 0;
        } catch (e) {}
      }
      video.muted = false;
      video.defaultMuted = false;
      video.volume = 1;
      video.removeAttribute("muted");
      var play = video.play();
      if (play && play.catch) {
        play.catch(function () {
          video.muted = false;
          video.play().catch(function () {});
        });
      }
    }

    function onUnlockGesture(event) {
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }
      unlockSound(true);
    }

    unmute.addEventListener("click", onUnlockGesture);
    unmute.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") onUnlockGesture(event);
    });

    wrap.addEventListener("click", function (event) {
      if (event.target.closest && event.target.closest(".angeles-resume")) return;
      if (unmuted && !video.muted) return;
      onUnlockGesture(event);
    });

    resume.addEventListener("click", function (event) {
      var btn = event.target.closest("button");
      if (!btn) return;
      event.preventDefault();
      event.stopPropagation();
      var restart = btn.getAttribute("data-resume") !== "continue";
      if (!restart) {
        if (saved > maxTime) maxTime = saved;
        video.currentTime = saved;
      }
      unlockSound(restart);
    });

    video.addEventListener("timeupdate", function () {
      if (video.currentTime > maxTime) maxTime = video.currentTime;
      var duration = video.duration && isFinite(video.duration) ? video.duration : Math.max(config.pitchTime * 2, 1);
      var ratio = Math.min(video.currentTime / duration, 1);
      barFill.style.width = (100 * Math.pow(ratio, 0.55)).toFixed(1) + "%";
      if (video.currentTime >= config.pitchTime) revealPitch();
      try {
        w.localStorage.setItem(storageKey(config.id), String(video.currentTime));
      } catch (e) {}
    });
    video.addEventListener("seeking", function () {
      if (video.currentTime > maxTime + 0.4) video.currentTime = maxTime;
    });
    video.addEventListener("ended", function () {
      revealPitch();
      emitEnded();
    });
    video.addEventListener("error", function () {
      // Videos are hosted separately. If the file is missing, keep the funnel reachable.
      revealPitch();
      if (config.kind === "vsl1") emitEnded();
    });
    video.addEventListener("contextmenu", function (event) {
      event.preventDefault();
    });

    var debugPitch = false;
    try {
      debugPitch =
        /^(localhost|127\.0\.0\.1)$/.test(w.location.hostname) &&
        new URLSearchParams(w.location.search).get("angeles_debug") === "pitch";
    } catch (e) {}

    if (debugPitch) {
      revealPitch();
    } else if (saved > 5) {
      resume.style.display = "flex";
      unmute.style.display = "none";
      playMuted();
    } else {
      playMuted();
    }

    if (config.kind === "vsl1" && w.AngelesTrack) w.AngelesTrack.viewContent();

    w.smartplayer = {
      on: function (name, cb) {
        if (name === "ended") w.smartplayer._ended = cb;
      },
    };
  }

  fetch(BASE + "/players.json")
    .then(function (r) {
      return r.json();
    })
    .then(function (players) {
      var config = players[playerId];
      if (!config) return;
      if (d.getElementById("vid-" + playerId)) mount(config);
      else {
        var tries = 0;
        var timer = w.setInterval(function () {
          tries += 1;
          if (d.getElementById("vid-" + playerId) || tries > 40) {
            w.clearInterval(timer);
            if (players[playerId]) mount(players[playerId]);
          }
        }, 50);
      }
    })
    .catch(function () {});
})(window, document);
