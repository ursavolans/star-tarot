import { RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { AccessGate } from "./components/AccessGate.tsx";
import { router } from "./router.tsx";
import "./styles/app.css";

// Automatically apply deployed PWA updates (especially in iOS Home Screen standalone mode).
if ("serviceWorker" in navigator) {
  let hasController = Boolean(navigator.serviceWorker.controller);
  let reloaded = false;

  const reloadOnce = () => {
    if (reloaded) return;
    reloaded = true;
    window.location.reload();
  };

  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hasController) {
      hasController = true;
      return;
    }
    if (reloaded) return;
    const active = document.activeElement;
    if (active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement) {
      active.addEventListener("blur", reloadOnce, { once: true });
      return;
    }
    reloadOnce();
  });

  // Check for a fresh Service Worker whenever the installed PWA returns to the foreground.
  let lastCheck = 0;
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") return;
    const now = Date.now();
    if (now - lastCheck < 60_000) return;
    lastCheck = now;
    void navigator.serviceWorker
      .getRegistration()
      .then((registration) => registration?.update())
      .catch(() => {});
  });
}

const rootEl = document.getElementById("root");
if (!rootEl) {
  throw new Error("Root element #root not found");
}

createRoot(rootEl).render(
  <StrictMode>
    <AccessGate>
      <RouterProvider router={router} />
    </AccessGate>
  </StrictMode>,
);
