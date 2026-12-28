import { createRootRoute, createRoute, createRouter, Outlet } from "@tanstack/react-router";
import { AppShell } from "./components/AppShell.tsx";

const rootRoute = createRootRoute({
  component: () => <Outlet />,
});

const VIEWS = ["comic", "echo", "atlas"] as const;

/** The open place lives in the URL so the system back gesture works inside the app. */
interface AppSearch {
  view?: (typeof VIEWS)[number];
  card?: string;
  shelf?: string;
  symbol?: string;
  deck?: string;
}

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  validateSearch: (search: Record<string, unknown>): AppSearch => {
    const view = VIEWS.find((known) => known === search.view);
    const next: AppSearch = view ? { view } : {};
    for (const key of ["card", "shelf", "symbol", "deck"] as const) {
      if (typeof search[key] === "string") next[key] = search[key];
    }
    return next;
  },
  component: AppShell,
});

const routeTree = rootRoute.addChildren([indexRoute]);

export const router = createRouter({
  routeTree,
  defaultPreload: "intent",
  scrollRestoration: true,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
