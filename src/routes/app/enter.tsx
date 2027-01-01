import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { SUPPORT_EMAIL } from "@/config/offer";
import { readQuizProfile } from "@/lib/tracking";

export const Route = createFileRoute("/app/enter")({
  head: () => ({
    meta: [{ title: "Enter your sanctuary" }],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Nunito+Sans:wght@400;600;700&display=swap",
      },
    ],
  }),
  component: EnterPage,
});

function EnterPage() {
  const quiz = typeof window === "undefined" ? {} : readQuizProfile();
  const [email, setEmail] = useState(quiz.email ?? "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    setError("");
    const response = await fetch("/api/app/enter", {
      method: "POST",
      credentials: "include",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = (await response.json()) as { ok?: boolean; error?: string };
    setBusy(false);
    if (!response.ok || !data.ok) {
      setError(data.error ?? "Please enter a valid email.");
      return;
    }
    window.location.href = "/app";
  };

  return (
    <main className="sanctuary-app">
      <div className="sanctuary-shell">
        <div className="sanctuary-enter" data-testid="app-enter">
          <p className="sanctuary-brand">Guardian Angel</p>
          <h1>Enter your sanctuary</h1>
          <p className="sanctuary-muted">
            Any email can open the sanctuary. If this address matches a paid reading, the highest
            tier you own is unlocked. Otherwise you begin with Starter, and higher gifts stay gently
            locked.
          </p>
          <label className="sanctuary-label">
            Email
            <input
              className="sanctuary-input"
              type="email"
              value={email}
              placeholder="Your email"
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <button
            type="button"
            className="sanctuary-cta"
            disabled={busy}
            onClick={() => void submit()}
          >
            {busy ? "Opening…" : "Open my reading"}
          </button>
          {error ? <p className="sanctuary-error">{error}</p> : null}
          <p className="sanctuary-foot">Questions? {SUPPORT_EMAIL}</p>
        </div>
      </div>
    </main>
  );
}
