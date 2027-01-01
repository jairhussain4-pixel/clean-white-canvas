/* Keep the cloned funnel on /angeles, swap checkout URLs from config, and drop leftover competitor calls. */
(function (w, d) {
  "use strict";
  var BASE = w.ANGELES_BASE_PATH || "/angeles";

  function rewrite(url) {
    if (typeof url !== "string") return url;
    if (/^https?:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/pdfobject\//.test(url)) {
      return BASE + "/vendor/pdfobject.min.js";
    }
    if (/^https?:\/\/fonts\.googleapis\.com\/css2\?family=Inter/.test(url)) {
      return BASE + "/vendor/inter.css";
    }
    if (/mahilaluz\.workers\.dev/.test(url) || /api\.brevo\.com/.test(url)) {
      return "data:application/json,{}";
    }
    return url;
  }

  function blocked(url) {
    try {
      var u = new URL(url, w.location.href);
      if (u.origin === w.location.origin) return false;
      // The owner's own UTM script is allowed; every other UTMify resource (the cloned funnel's old pixel) stays blocked.
      if (u.hostname === "cdn.utmify.com.br" && u.pathname === "/scripts/utms/latest.js") return false;
      return /(^|\.)(googletagmanager\.com|google-analytics\.com|analytics\.google\.com|doubleclick\.net|utmify\.com\.br|cloudflareinsights\.com|ipify\.org|sentry\.io|vturb\.com|converteai\.net|b-cdn\.net|mahilaluz\.workers\.dev|brevo\.com|posthog\.com)$/i.test(
        u.hostname,
      );
    } catch (e) {
      return false;
    }
  }

  var desc = Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, "src");
  Object.defineProperty(HTMLScriptElement.prototype, "src", {
    get: function () {
      return desc.get.call(this);
    },
    set: function (v) {
      desc.set.call(this, blocked(v) ? "data:text/javascript," : rewrite(v));
    },
    configurable: true,
  });

  var setAttr = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function (name, value) {
    if ((name === "src" || name === "href") && typeof value === "string") {
      if ((this.tagName === "SCRIPT" || this.tagName === "LINK") && blocked(value)) value = "data:,";
      else value = rewrite(value);
    }
    return setAttr.call(this, name, value);
  };

  var ofetch = w.fetch;
  w.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    if (blocked(url) || /mahilaluz\.workers\.dev/.test(url)) {
      return Promise.resolve(
        new Response("{}", { status: 200, headers: { "Content-Type": "application/json" } }),
      );
    }
    if (typeof input === "string") input = rewrite(input);
    return ofetch.call(this, input, init);
  };

  var oopen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, url) {
    if (blocked(url) || /mahilaluz\.workers\.dev/.test(String(url))) url = "data:application/json,{}";
    arguments[1] = rewrite(url);
    return oopen.apply(this, arguments);
  };

  if (navigator.sendBeacon) {
    var ob = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = function (url, data) {
      if (blocked(url) || /mahilaluz\.workers\.dev/.test(String(url))) return true;
      return ob(url, data);
    };
  }

  function checkoutKind(href) {
    var value = String(href || "");
    if (value.indexOf("ch_HKtKMHKYvXvture") >= 0 || value.indexOf("hotmart") >= 0) return "brd";
    if (
      value.indexOf("ch_oFiymEWTConf67z") >= 0 ||
      value.indexOf("cakto") >= 0 ||
      value.indexOf("whop.com/checkout") >= 0
    ) {
      return w.location.pathname.indexOf("/brd") >= 0 ? "brd" : "vsl2";
    }
    return "";
  }

  function patchBrdCheckout() {
    var anchors = d.querySelectorAll("a[href]");
    anchors.forEach(function (a) {
      var kind = checkoutKind(a.href);
      if (!kind || typeof w.angelesCheckoutUrl !== "function") return;
      a.href = w.angelesCheckoutUrl(kind);
      a.setAttribute("data-angeles-checkout", kind);
    });
  }

  function openAttributedCheckout(kind, popup, fallbackUrl) {
    var payload =
      typeof w.angelesCheckoutPayload === "function"
        ? w.angelesCheckoutPayload(kind)
        : { kind: kind, event_source_url: w.location.href };
    return w
      .fetch("/api/angeles/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      })
      .then(function (response) {
        return response.json().then(function (body) {
          if (!response.ok || !body || typeof body.checkout_url !== "string") throw new Error("checkout");
          return body.checkout_url;
        });
      })
      .then(function (checkoutUrl) {
        if (popup && !popup.closed) popup.location = checkoutUrl;
        else w.location.href = checkoutUrl;
      })
      .catch(function () {
        // Never lose a sale: if the attributed checkout cannot be created, open the fixed
        // checkout link. The return visit then links the payment to this campaign session.
        if (fallbackUrl && fallbackUrl.indexOf("https://whop.com/checkout/") === 0) {
          if (popup && !popup.closed) popup.location = fallbackUrl;
          else w.location.href = fallbackUrl;
          return;
        }
        if (popup && !popup.closed) popup.close();
        w.alert("No se pudo abrir el pago. Inténtalo de nuevo.");
      });
  }

  d.addEventListener(
    "click",
    function (event) {
      var a = event.target && event.target.closest ? event.target.closest("a") : null;
      if (!a || !a.href) return;
      var kind = a.getAttribute("data-angeles-checkout") || checkoutKind(a.href);
      if (!kind) return;
      event.preventDefault();
      if (typeof w.angelesCheckoutUrl === "function") a.href = w.angelesCheckoutUrl(kind);
      if (w.AngelesTrack) {
        var price = (w.ANGELES_PRICES && w.ANGELES_PRICES[kind]) || (kind === "brd" ? 19 : 27);
        w.AngelesTrack.initiateCheckout(price);
      }
      var popup = a.target === "_blank" ? w.open("about:blank", "_blank") : null;
      openAttributedCheckout(kind, popup, a.href);
    },
    true,
  );

  var observer = new MutationObserver(patchBrdCheckout);
  observer.observe(d.documentElement, { childList: true, subtree: true });
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", patchBrdCheckout);
  else patchBrdCheckout();
})(window, document);
