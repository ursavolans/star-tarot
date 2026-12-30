import { RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { AccessGate } from "./components/AccessGate.tsx";
import { router } from "./router.tsx";
import "./styles/app.css";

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
