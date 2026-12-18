import { StrictMode, startTransition } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { routes } from "./routes";

// Hydration takes over the theme links after the initial load or fallback.
declare const themeReady: Promise<void>;
await themeReady;

const app = (
  <StrictMode>
    <RouterProvider router={createBrowserRouter(routes)} />
  </StrictMode>
);

// The build prerenders each page; the dev server doesn't.
const root = document.getElementById("root") as HTMLElement;
if (import.meta.env.DEV) createRoot(root).render(app);
else
  startTransition(() => {
    hydrateRoot(root, app);
  });
