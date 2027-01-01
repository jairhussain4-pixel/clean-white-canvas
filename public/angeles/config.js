/* Angeles funnel config. Change ANGELES_VIDEO_BASE when the videos are hosted. */
(function (w) {
  w.ANGELES_VIDEO_BASE = "https://durable-seashell-newt-78.hostingersite.com/media/angeles/";
  w.ANGELES_CHECKOUTS = {
    vsl2: "https://whop.com/checkout/ch_oFiymEWTConf67z/",
    brd: "https://whop.com/checkout/ch_HKtKMHKYvXvture/",
  };
  w.ANGELES_PRICES = { vsl2: 27, brd: 19 };
  w.ANGELES_OFFERS = {
    vsl2: [
      {
        kind: "vsl2",
        name: "Mapa del Ángel de la Guarda",
        price: 27,
        billing: "Pago único",
        cta: "Comprar ahora",
      },
    ],
  };
  w.ANGELES_BASE_PATH = "/angeles";
  w.ANGELES_PIXEL_ID = "2072815836722059";
  w.angelesVideoUrl = function (filename) {
    var base = String(w.ANGELES_VIDEO_BASE || "").replace(/\/?$/, "/");
    return base + String(filename || "").replace(/^\//, "");
  };
  w.angelesCheckoutUrl = function (kind) {
    var raw = (w.ANGELES_CHECKOUTS && w.ANGELES_CHECKOUTS[kind]) || "";
    try {
      var url = new URL(raw, w.location.href);
      var stored = {};
      var profile = {};
      try {
        stored = JSON.parse(w.localStorage.getItem("ga_tracking") || "{}") || {};
      } catch (e) {}
      try {
        profile = JSON.parse(w.localStorage.getItem("angeles_quiz_profile") || "{}") || {};
      } catch (e) {}
      var params = new URLSearchParams(w.location.search);
      function value(key) {
        return params.get(key) || stored[key] || profile[key] || "";
      }
      if (profile.email) url.searchParams.set("email", profile.email);
      [
        ["first_name", profile.firstName || profile.first_name],
        ["sign", profile.sign],
        ["birth_date", profile.birthDate || profile.birth_date],
        ["email", profile.email],
        ["utm_source", value("utm_source")],
        ["utm_medium", value("utm_medium")],
        ["utm_campaign", value("utm_campaign")],
        ["utm_term", value("utm_term")],
        ["utm_content", value("utm_content")],
        ["utm_id", value("utm_id")],
        ["fbclid", value("fbclid")],
        ["fbp", stored.fbp],
        ["fbc", stored.fbc],
        ["src", value("src")],
        ["sck", value("sck")],
        ["tracking_session_id", stored.tracking_session_id],
        ["event_source_url", stored.event_source_url || w.location.href],
      ].forEach(function (entry) {
        if (entry[1]) url.searchParams.set("metadata[" + entry[0] + "]", entry[1]);
      });
      ["src", "sck", "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "utm_id", "fbclid"].forEach(
        function (key) {
          var next = value(key);
          if (next && !url.searchParams.get(key)) url.searchParams.set(key, next);
        },
      );
      return url.toString();
    } catch (e) {
      return raw;
    }
  };
  w.angelesCheckoutPayload = function (kind) {
    var stored = {};
    var profile = {};
    try {
      stored = JSON.parse(w.localStorage.getItem("ga_tracking") || "{}") || {};
    } catch (e) {}
    try {
      profile = JSON.parse(w.localStorage.getItem("angeles_quiz_profile") || "{}") || {};
    } catch (e) {}
    var params = new URLSearchParams(w.location.search);
    function value(key) {
      return params.get(key) || stored[key] || profile[key] || "";
    }
    var payload = {
      kind: kind === "brd" ? "brd" : "vsl2",
      event_source_url: stored.event_source_url || w.location.href,
    };
    [
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_term",
      "utm_content",
      "utm_id",
      "fbclid",
      "src",
      "sck",
    ].forEach(function (key) {
      var next = value(key);
      if (next) payload[key] = next;
    });
    ["fbp", "fbc", "tracking_session_id"].forEach(function (key) {
      if (stored[key]) payload[key] = stored[key];
    });
    if (profile.firstName || profile.first_name) payload.first_name = profile.firstName || profile.first_name;
    if (profile.sign) payload.sign = profile.sign;
    if (profile.birthDate || profile.birth_date) payload.birth_date = profile.birthDate || profile.birth_date;
    if (profile.email) payload.email = profile.email;
    return payload;
  };
})(window);
