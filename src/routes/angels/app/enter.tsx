import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { ANGELS_EN_SUPPORT_EMAIL } from "@/config/angels-en-offer";

export const Route = createFileRoute("/angels/app/enter")({
  component: AngelsAppEnter,
});

function AngelsAppEnter() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    setBusy(true);
    setError("");
    const response = await fetch("/api/app/enter", {
      method: "POST",
      credentials: "include",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = (await response.json()) as { ok?: boolean };
    setBusy(false);
    if (!response.ok || !data.ok) {
      setError("Please enter a valid email address.");
      return;
    }
    window.location.href = "/angels/app";
  };

  return (
    <main className="sanctuary-app">
      <div className="sanctuary-shell">
        <div className="sanctuary-enter" data-testid="angels-app-enter">
          <p className="sanctuary-brand">Guardian Angel Map</p>
          <h1>Enter your sanctuary</h1>
          <p className="sanctuary-muted">
            Use the email address from your purchase to unlock your full personalized Guardian Angel Map and all included gifts.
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
          <button type="button" className="sanctuary-cta" disabled={busy} onClick={() => void submit()}>
            {busy ? "Opening…" : "Open my reading"}
          </button>
          {error ? <p className="sanctuary-error">{error}</p> : null}
          <p className="sanctuary-foot">Questions? {ANGELS_EN_SUPPORT_EMAIL}</p>
        </div>
      </div>
    </main>
  );
}
