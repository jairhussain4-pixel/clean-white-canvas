import { useEffect, useState } from "react";

import { angelesStaticHtmlPath } from "@/lib/angeles/static-preview";

/**
 * Lovable preview can hand /angeles to the React router instead of the static files.
 * Load the HTML in place so the URL stays /angeles (Vue history base) and query/hash survive.
 * Production never mounts this: the server handler already returned the static page.
 */
export function AngelesStaticPreview({ splat }: { splat: string }) {
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    const htmlPath = angelesStaticHtmlPath(splat);
    if (!htmlPath) {
      setMissing(true);
      return;
    }

    let cancelled = false;
    void fetch(htmlPath, { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("missing angeles page");
        return response.text();
      })
      .then((html) => {
        if (cancelled) return;
        document.open();
        document.write(html);
        document.close();
      })
      .catch(() => {
        if (!cancelled) setMissing(true);
      });

    return () => {
      cancelled = true;
    };
  }, [splat]);

  if (missing) {
    return <p>Not found</p>;
  }

  return null;
}
