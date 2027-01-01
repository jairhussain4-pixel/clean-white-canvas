import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { SUPPORT_EMAIL } from "@/config/offer";
import { readQuizProfile } from "@/lib/tracking";

export const Route = createFileRoute("/app/enter")({
  head: () => ({
    meta: [{ title: "Enter your sanctuary" }],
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
    <main className="angel-page">
      <div className="angel-wrap app-wrap" data-testid="app-enter">
        <p className="offer-kicker">Member app</p>
        <h1 className="angel-h1">Enter with your email</h1>
        <p className="angel-sub">
          Any email can open the sanctuary. If this address matches a paid reading, the highest tier
          you own is unlocked. Otherwise you begin with Starter, and higher gifts stay gently
          locked.
        </p>
        <input
          className="angel-inp"
          type="email"
          value={email}
          placeholder="Your email"
          onChange={(e) => setEmail(e.target.value)}
        />
        <button type="button" className="angel-cta" disabled={busy} onClick={() => void submit()}>
          Open my reading
        </button>
        {error ? <p className="angel-contador">{error}</p> : null}
        <p className="angel-contador" style={{ marginTop: 16 }}>
          Questions? {SUPPORT_EMAIL}
        </p>
      </div>
    </main>
  );
}
