import { Toaster } from "@roprgm/ui/toast";
import { TooltipProvider } from "@roprgm/ui/tooltip";
import { useEffect } from "react";
import { Outlet, ScrollRestoration, useMatches } from "react-router";
import { head, type Meta } from "@/head";
import { MobileBar, Sidebar } from "./sidebar";
import { ThemePicker, useTheme } from "./theme";

/** The page's head, kept in step as it navigates; the build writes each page's in its HTML. */
function useHead() {
  const handle = useMatches().at(-1)?.handle as Meta;
  useEffect(() => {
    const { title, canonical, meta } = head(handle);
    document.title = title;
    if (canonical)
      document
        .querySelector('link[rel="canonical"]')
        ?.setAttribute("href", canonical);
    for (const [attribute, key, value = ""] of meta)
      document
        .querySelector(`meta[${attribute}="${key}"]`)
        ?.setAttribute("content", value);
  }, [handle]);
}

export function Layout() {
  useHead();
  const theme = useTheme();
  return (
    <TooltipProvider>
      <div className="mx-auto flex max-w-screen-2xl">
        <Sidebar>
          <ThemePicker {...theme} />
        </Sidebar>
        <main className="min-w-0 flex-1">
          <MobileBar>
            <ThemePicker {...theme} />
          </MobileBar>
          <Outlet />
        </main>
      </div>
      <Toaster />
      <ScrollRestoration getKey={({ state, key }) => state?.scrollKey ?? key} />
    </TooltipProvider>
  );
}
