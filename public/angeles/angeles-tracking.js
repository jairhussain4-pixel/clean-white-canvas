/* Same Meta pixel + CAPI pattern as the Guardian Angel pages. Purchase is never fired here. */
(function (w, d) {
  "use strict";
  var PIXEL_ID = w.ANGELES_PIXEL_ID || "2072815836722059";
  var TRACKING_KEY = "ga_tracking";
  var PROFILE_KEY = "angeles_quiz_profile";

  function readCookie(name) {
    var match = d.cookie.split("; ").find(function (part) {
      return part.indexOf(name + "=") === 0;
    });
    return match ? decodeURIComponent(match.split("=").slice(1).join("=")) : undefined;
  }

  function readStored() {
    try {
      return JSON.parse(w.localStorage.getItem(TRACKING_KEY) || "{}") || {};
    } catch (e) {
      return {};
    }
  }

  function captureTracking() {
    var params = new URLSearchParams(w.location.search);
    var stored = readStored();
    var next = Object.assign({}, stored, {
      tracking_session_id: stored.tracking_session_id || crypto.randomUUID(),
    });
    function assign(key, value) {
      if (value) next[key] = value;
    }
    assign("src", params.get("src") || stored.src);
    assign("sck", params.get("sck") || stored.sck);
    assign("utm_source", params.get("utm_source") || stored.utm_source);
    assign("utm_medium", params.get("utm_medium") || stored.utm_medium);
    assign("utm_campaign", params.get("utm_campaign") || stored.utm_campaign);
    assign("utm_term", params.get("utm_term") || stored.utm_term);
    assign("utm_content", params.get("utm_content") || stored.utm_content);
    assign("utm_id", params.get("utm_id") || stored.utm_id);
    assign("fbclid", params.get("fbclid") || stored.fbclid);
    assign(
      "event_source_url",
      params.toString() || !stored.event_source_url ? w.location.href : stored.event_source_url,
    );
    var fbp =
      readCookie("_fbp") ||
      stored.fbp ||
      "fb.1." + Date.now() + "." + crypto.getRandomValues(new Uint32Array(1))[0];
    assign("fbp", fbp);
    d.cookie =
      "_fbp=" +
      encodeURIComponent(fbp) +
      "; Path=/; Max-Age=7776000; SameSite=Lax" +
      (w.location.protocol === "https:" ? "; Secure" : "");
    var fbclid = params.get("fbclid");
    var existingFbc = readCookie("_fbc") || stored.fbc;
    var fbc = fbclid
      ? existingFbc && existingFbc.slice(-fbclid.length - 1) === "." + fbclid
        ? existingFbc
        : "fb.1." + Date.now() + "." + fbclid
      : existingFbc;
    assign("fbc", fbc);
    if (fbc) {
      d.cookie =
        "_fbc=" +
        encodeURIComponent(fbc) +
        "; Path=/; Max-Age=7776000; SameSite=Lax" +
        (w.location.protocol === "https:" ? "; Secure" : "");
    }
    try {
      w.localStorage.setItem(TRACKING_KEY, JSON.stringify(next));
    } catch (e) {}
    return next;
  }

  function readProfile() {
    try {
      return JSON.parse(w.localStorage.getItem(PROFILE_KEY) || "{}") || {};
    } catch (e) {
      return {};
    }
  }

  w.angelesSaveProfile = function (profile) {
    var current = readProfile();
    var next = Object.assign({}, current, profile || {});
    try {
      w.localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
    } catch (e) {}
    return next;
  };

  function initializePixel() {
    if (w.gaMetaInitialized || !PIXEL_ID) return;
    w.gaMetaInitialized = true;
    if (!w.fbq) {
      var queue = [];
      var pixel = function () {
        if (pixel.callMethod) pixel.callMethod.apply(pixel, arguments);
        else queue.push(arguments);
      };
      pixel.push = pixel;
      pixel.loaded = true;
      pixel.version = "2.0";
      pixel.queue = queue;
      w.fbq = pixel;
      var script = d.createElement("script");
      script.src = "https://connect.facebook.net/en_US/fbevents.js";
      script.async = true;
      d.head.appendChild(script);
    }
    w.fbq("init", PIXEL_ID);
  }

  function track(eventName, extra) {
    extra = extra || {};
    initializePixel();
    var eventId = crypto.randomUUID();
    var profile = readProfile();
    var event = {
      eventName: eventName,
      eventId: eventId,
      eventTime: Math.floor(Date.now() / 1000),
      sourceUrl: w.location.href,
      campaign: captureTracking(),
    };
    if (profile.email) event.email = profile.email;
    if (profile.firstName) event.firstName = profile.firstName;
    if (extra.email) event.email = extra.email;
    if (extra.firstName) event.firstName = extra.firstName;
    if (extra.value !== undefined) {
      event.value = extra.value;
      event.currency = "USD";
    }
    if (w.fbq) {
      w.fbq(
        "track",
        eventName,
        extra.value !== undefined ? { value: extra.value, currency: "USD" } : {},
        { eventID: eventId },
      );
    }
    var body = JSON.stringify(event);
    var send = function (attempt) {
      fetch("/api/angeles/event", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: body,
        keepalive: true,
      })
        .then(function (response) {
          if (response.ok || response.status < 500) return;
          throw new Error("retry");
        })
        .catch(function () {
          if (attempt < 2) w.setTimeout(function () { send(attempt + 1); }, 1000 * (attempt + 1));
        });
    };
    send(0);
    return eventId;
  }

  w.AngelesTrack = {
    captureTracking: captureTracking,
    pageView: function () {
      return track("PageView");
    },
    viewContent: function () {
      return track("ViewContent");
    },
    lead: function (email, firstName) {
      w.angelesSaveProfile({ email: email, firstName: firstName });
      return track("Lead", { email: email, firstName: firstName });
    },
    initiateCheckout: function (value) {
      return track("InitiateCheckout", { value: value });
    },
  };

  captureTracking();
  if (d.readyState === "loading") {
    d.addEventListener("DOMContentLoaded", function () {
      w.AngelesTrack.pageView();
    });
  } else {
    w.AngelesTrack.pageView();
  }
})(window, document);
