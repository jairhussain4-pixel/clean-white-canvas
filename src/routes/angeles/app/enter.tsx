import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { ANGELES_SUPPORT_EMAIL } from "@/config/angeles-offer";
import { readQuizProfile } from "@/lib/tracking";

export const Route = createFileRoute("/angeles/app/enter")({
  head: () => ({
    meta: [{ title: "Entrar a tu santuario" }],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Nunito+Sans:wght@400;600;700&display=swap",
      },
    ],
  }),
  component: AngelesEnterPage,
});

function AngelesEnterPage() {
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
      setError("Escribe un correo válido.");
      return;
    }
    window.location.href = "/angeles/app";
  };

  return (
    <main className="sanctuary-app">
      <div className="sanctuary-shell">
        <div className="sanctuary-enter" data-testid="angeles-app-enter">
          <p className="sanctuary-brand">Ángel de la Guarda</p>
          <h1>Entra a tu santuario</h1>
          <p className="sanctuary-muted">
            Cualquier correo puede abrir el santuario. Si esta dirección coincide con una compra del
            Mapa, se desbloquean tu lectura y los regalos. Si no, empiezas con la vista previa.
          </p>
          <label className="sanctuary-label">
            Correo
            <input
              className="sanctuary-input"
              type="email"
              value={email}
              placeholder="Tu correo"
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <button type="button" className="sanctuary-cta" disabled={busy} onClick={() => void submit()}>
            {busy ? "Abriendo…" : "Abrir mi lectura"}
          </button>
          {error ? <p className="sanctuary-error">{error}</p> : null}
          <p className="sanctuary-foot">¿Preguntas? {ANGELES_SUPPORT_EMAIL}</p>
        </div>
      </div>
    </main>
  );
}
