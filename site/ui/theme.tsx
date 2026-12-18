import { Select } from "@roprgm/ui/select";
import { toast } from "@roprgm/ui/toast";
import { useEffectEvent, useLayoutEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";

const themes = [
  { value: "default", label: "Default" },
  { value: "studio", label: "Studio" },
] as const;

type Theme = (typeof themes)[number]["value"];

function stylesheet(theme: Theme) {
  return document.getElementById(`theme-${theme}`) as HTMLLinkElement;
}

function remember(theme: Theme) {
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // The URL still works when storage is blocked.
  }
}

export function useTheme() {
  const { search, hash } = useLocation();
  const navigate = useNavigate();
  const [theme, setTheme] = useState<Theme>();
  const requested = new URLSearchParams(search).get("theme");

  const target =
    requested === "studio" || requested === "default" ? requested : theme;

  function select(value: Theme) {
    const params = new URLSearchParams(search);
    params.set("theme", value);
    navigate(
      { search: params.toString(), hash },
      { replace: true, preventScrollReset: true },
    );
  }

  const reportFailure = useEffectEvent((fallback: Theme) => {
    toast.add({ title: "Could not load the theme", priority: "high" });
    select(fallback);
  });

  useLayoutEffect(() => {
    const studio = stylesheet("studio");
    const active =
      studio.disabled || studio.media === "not all" ? "default" : "studio";
    const next = target ?? active;
    const sheet = stylesheet(next);
    const previous = stylesheet(next === "studio" ? "default" : "studio");

    function loaded() {
      // Keep both sheets cached after the first switch.
      previous.media = "not all";
      sheet.media = "all";
      remember(next);
    }

    function failed() {
      sheet.disabled = true;
      previous.media = "all";
      previous.disabled = false;
      const fallback = next === "studio" ? "default" : "studio";
      setTheme(fallback);
      reportFailure(fallback);
    }

    if (studio.hasAttribute("data-failed")) {
      delete studio.dataset.failed;
      setTheme("default");
      remember("default");
      reportFailure("default");
      return;
    }
    setTheme(next);
    if (!sheet.disabled && sheet.sheet) {
      loaded();
      return;
    }

    sheet.onload = loaded;
    sheet.onerror = failed;
    sheet.disabled = false;
    return () => {
      sheet.onload = null;
      sheet.onerror = null;
      if (sheet.media === "not all") {
        sheet.disabled = true;
      }
    };
  }, [target]);

  return { theme: theme ?? "default", select };
}

export function ThemePicker({ theme, select }: ReturnType<typeof useTheme>) {
  return (
    <Select
      aria-label="Theme"
      items={themes}
      value={theme}
      className="ml-auto w-24 md:ml-0 md:w-full"
      onValueChange={(value) => {
        if (value) {
          select(value);
        }
      }}
    />
  );
}
