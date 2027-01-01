/* Angeles funnel config. Change ANGELES_VIDEO_BASE when the videos are hosted. */
(function (w) {
  w.ANGELES_VIDEO_BASE = "https://durable-seashell-newt-78.hostingersite.com/media/angeles/";
  w.ANGELES_CHECKOUTS = {
    vsl2: "https://pay.cakto.com.br/nkbs7mv",
    brd: "https://pay.hotmart.com/F104130064X?off=z1wnmgj0&checkoutMode=10",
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
      try {
        stored = JSON.parse(w.localStorage.getItem("ga_tracking") || "{}") || {};
      } catch (e) {}
      var params = new URLSearchParams(w.location.search);
      [
        "utm_source",
        "utm_medium",
        "utm_campaign",
        "utm_term",
        "utm_content",
        "src",
        "sck",
        "fbclid",
      ].forEach(function (key) {
        var value = params.get(key) || stored[key];
        if (value && !url.searchParams.get(key)) url.searchParams.set(key, value);
      });
      return url.toString();
    } catch (e) {
      return raw;
    }
  };
})(window);
