import { useEffect } from "react";

import { META_PIXEL_ID, UTMIFY_PIXEL_ID } from "@/config/offer";
import { captureTracking } from "@/lib/tracking";

export function TrackingScripts() {
  useEffect(() => {
    captureTracking();
    if (META_PIXEL_ID.trim()) {
      const script = document.createElement("script");
      script.innerHTML = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${META_PIXEL_ID.trim()}');fbq('track','PageView');`;
      document.head.appendChild(script);
    }
    if (UTMIFY_PIXEL_ID.trim()) {
      const script = document.createElement("script");
      script.src = "https://cdn.utmify.com.br/scripts/utms/latest.js";
      script.async = true;
      script.dataset["utmify"] = UTMIFY_PIXEL_ID.trim();
      document.head.appendChild(script);
    }
  }, []);
  return null;
}
