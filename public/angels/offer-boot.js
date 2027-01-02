/* Keep the VSL offer card correct even if an older cached player-boot.js is still running. */
(function (w, d) {
  "use strict";

  var BASE = w.ANGELES_BASE_PATH || "/angeles";
  var STYLE_ID = "angeles-offer-boot-style";
  var players = null;
  var SEEN_KEY = "angeles_offer_seen";
  var saved = false;

  // Remember in this browser that the visitor already reached the offer, so the
  // buy button shows straight away when they come back to the video.
  function readSeen() {
    try {
      return w.localStorage.getItem(SEEN_KEY) === "1";
    } catch (e) {
      return false;
    }
  }

  function saveSeen() {
    if (saved) return;
    saved = true;
    try {
      w.localStorage.setItem(SEEN_KEY, "1");
    } catch (e) {}
  }

  var revealed = readSeen();
  saved = revealed;

  if (!d.getElementById(STYLE_ID)) {
    var style = d.createElement("style");
    style.id = STYLE_ID;
    style.textContent =
      ".personalized-video-container,.personalized-video-container-p2,.video-p2-section>div{display:flex!important;flex-direction:column!important;align-items:center!important}" +
      ".video-p2-section [id^='vid-']{display:flex!important;flex-direction:column!important;align-items:center!important;width:100%!important;max-width:400px!important}" +
      ".video-p2-section .angeles-player{width:min(400px,calc((100vh - 280px) * 9 / 16))!important;max-width:400px!important;margin:0 auto}" +
      ".video-p2-section .angeles-player video{display:block;width:100%!important;max-width:100%!important;height:auto!important;max-height:none!important;margin:0 auto;background:#000}" +
      ".angeles-cta{display:none!important;flex-direction:column!important;gap:14px!important;align-items:stretch!important;width:100%!important;max-width:400px!important;margin:18px auto 28px!important;padding:0 4px!important;box-sizing:border-box!important}" +
      ".angeles-cta.is-visible{display:flex!important}" +
      ".angeles-offer{width:100%!important;padding:18px 16px 16px!important;border-radius:16px!important;background:rgba(7,14,36,.78)!important;border:1px solid rgba(255,255,255,.16)!important;box-shadow:0 10px 28px rgba(0,0,0,.28)!important;text-align:center!important;color:#fff!important;box-sizing:border-box!important}" +
      ".angeles-offer-name{margin:0 0 8px!important;font:700 20px/1.3 Sora,Inter,sans-serif!important;color:#fff!important}" +
      ".angeles-offer-price{margin:0!important;font:800 32px/1.15 Inter,Sora,sans-serif!important;color:#fff!important}" +
      ".angeles-offer-note{margin:6px 0 14px!important;font:500 14px/1.35 Inter,Sora,sans-serif!important;color:#d5e4ff!important}" +
      ".angeles-offer a,.angeles-cta .angeles-offer a{display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;min-width:0!important;min-height:54px!important;padding:14px 20px!important;border-radius:38px!important;background:#22c830!important;color:#fff!important;font:700 20px/1.2 Inter,Sora,sans-serif!important;text-decoration:none!important;box-sizing:border-box!important}" +
      "@media (max-width:420px){.angeles-offer-name{font-size:18px}.angeles-offer-price{font-size:28px}.angeles-offer a{font-size:18px}}";
    d.head.appendChild(style);
  }

  function plan() {
    var list = w.ANGELES_OFFERS && w.ANGELES_OFFERS.vsl2;
    if (list && list[0]) return list[0];
    return {
      kind: "vsl2",
      name: "Mapa del Ángel de la Guarda",
      price: (w.ANGELES_PRICES && w.ANGELES_PRICES.vsl2) || 27,
      billing: "Pago único",
      cta: "Comprar ahora",
    };
  }

  function checkoutHref() {
    if (typeof w.angelesCheckoutUrl === "function") return w.angelesCheckoutUrl("vsl2");
    return (w.ANGELES_CHECKOUTS && w.ANGELES_CHECKOUTS.vsl2) || "#";
  }

  function vsl2Host() {
    var section = d.querySelector(".video-p2-section") || d.querySelector(".ps03120003100000");
    if (!section) return null;
    return section.querySelector("[id^='vid-']");
  }

  function pitchTimeFor(host) {
    if (!host || !players) return 0;
    var id = String(host.id || "").replace(/^vid-/, "");
    return (players[id] && Number(players[id].pitchTime)) || 0;
  }

  function isBuyLink(node) {
    return node && /comprar ahora|buy now/i.test(String(node.textContent || "").trim());
  }

  function legacyButtons() {
    return Array.prototype.filter.call(d.querySelectorAll("a"), function (a) {
      return isBuyLink(a) && !(a.closest && a.closest(".angeles-offer"));
    });
  }

  function isShown(node) {
    if (!node) return false;
    var style = w.getComputedStyle(node);
    if (style.display === "none" || style.visibility === "hidden") return false;
    var box = node.getBoundingClientRect();
    return box.width > 0 && box.height > 0;
  }

  function legacyVisible() {
    return legacyButtons().some(isShown);
  }

  function videoPastPitch(host) {
    var video = host && host.querySelector("video");
    if (!video) return false;
    var pitch = pitchTimeFor(host);
    return pitch > 0 && video.currentTime >= pitch;
  }

  function properCard() {
    return d.querySelector(".angeles-offer");
  }

  function refreshCheckout(card) {
    var link = card && card.querySelector("a");
    if (!link) return;
    link.href = checkoutHref();
    link.setAttribute("data-angeles-checkout", "vsl2");
  }

  function buildCard() {
    var offer = plan();
    var card = d.createElement("article");
    card.className = "angeles-offer";
    var name = d.createElement("h3");
    name.className = "angeles-offer-name";
    name.textContent = offer.name || "Mapa del Ángel de la Guarda";
    var price = d.createElement("p");
    price.className = "angeles-offer-price";
    price.textContent = "$" + (offer.price != null ? offer.price : 27);
    var note = d.createElement("p");
    note.className = "angeles-offer-note";
    note.textContent = offer.billing || "Pago único";
    var link = d.createElement("a");
    link.href = checkoutHref();
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = offer.cta || "Comprar ahora";
    link.setAttribute("data-angeles-checkout", "vsl2");
    card.appendChild(name);
    card.appendChild(price);
    card.appendChild(note);
    card.appendChild(link);
    return card;
  }

  function removeLegacy() {
    legacyButtons().forEach(function (a) {
      var parent = a.parentNode;
      if (a.parentNode) a.parentNode.removeChild(a);
      if (
        parent &&
        parent.classList &&
        parent.classList.contains("angeles-cta") &&
        !parent.querySelector(".angeles-offer") &&
        !parent.querySelector("a")
      ) {
        if (parent.parentNode) parent.parentNode.removeChild(parent);
      }
    });
  }

  function ensureCard(host, show) {
    var card = properCard();
    var cta = card && card.closest ? card.closest(".angeles-cta") : null;
    if (!cta) {
      cta = d.createElement("div");
      cta.className = "angeles-cta";
      cta.id = "angeles-offer-card";
      cta.appendChild(buildCard());
      host.appendChild(cta);
      card = cta.querySelector(".angeles-offer");
    } else if (cta.parentNode !== host) {
      host.appendChild(cta);
    }
    refreshCheckout(card);
    if (show) cta.classList.add("is-visible");
    if (host.parentNode && host.parentNode.style) {
      host.parentNode.style.display = "flex";
      host.parentNode.style.flexDirection = "column";
      host.parentNode.style.alignItems = "center";
    }
  }

  function tick() {
    var host = vsl2Host();
    if (!host || !host.querySelector(".angeles-player, video")) return;
    if (legacyVisible() || videoPastPitch(host) || d.querySelector(".angeles-cta.is-visible .angeles-offer")) {
      revealed = true;
      // A video that failed to load also opens the offer; that is not "already watched".
      var video = host.querySelector("video");
      if (!video || !video.error) saveSeen();
    }
    if (legacyButtons().length) removeLegacy();
    if (revealed || properCard() || videoPastPitch(host)) ensureCard(host, revealed);
  }

  fetch(BASE + "/players.json")
    .then(function (r) {
      return r.json();
    })
    .then(function (data) {
      players = data || {};
    })
    .catch(function () {
      players = {};
    });

  var observer = new MutationObserver(tick);
  observer.observe(d.documentElement, { childList: true, subtree: true });
  w.setInterval(tick, 300);
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", tick);
  else tick();
})(window, document);
