import { Select } from "@roprgm/ui/select";
import { toast } from "@roprgm/ui/toast";
import { useEffect, useEffectEvent, useState } from "react";
import { useLocation, useNavigate, useNavigationType } from "react-router";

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
  const { search, hash, state, key } = useLocation();
  const navigate = useNavigate();
  const [theme, setTheme] = useState<Theme>();
  const action = useNavigationType();
  const param = new URLSearchParams(search).get("theme");
  const requested =
    param === "studio" || param === "default" ? param : undefined;

  // Back and Forward should restore the page, keeping the latest choice.
  const restoring =
    action === "POP" && theme && requested && requested !== theme;
  const target = restoring ? theme : (requested ?? theme);

  function select(value: Theme, fallback = false) {
    const params = new URLSearchParams(search);
    params.set("theme", value);
    navigate(
      { search: params.toString(), hash },
      // Reuse the current scroll position even if the user left the linked heading.
      {
        replace: true,
        state: { fallback, scrollKey: state?.scrollKey ?? key },
      },
    );
  }

  const reportFailure = useEffectEvent((fallback: Theme) => {
    toast.add({ title: "Could not load the theme", priority: "high" });
    select(fallback, true);
  });

  const restore = useEffectEvent(select);
  useEffect(() => {
    if (restoring && theme) {
      restore(theme);
    }
  }, [restoring, theme]);

  const save = Boolean(requested && !state?.fallback);
  useEffect(() => {
    const studio = stylesheet("studio");
    const active =
      studio.disabled || studio.media === "not all" ? "default" : "studio";
    const recovering = stylesheet(active).hasAttribute("data-fallback");
    const next = recovering ? active : (target ?? active);
    const sheet = stylesheet(next);
    const previous = stylesheet(next === "studio" ? "default" : "studio");

    function loaded() {
      // Keep both sheets cached after the first switch.
      if (previous.media !== "not all") {
        previous.media = "not all";
      }
      if (sheet.media !== "all") {
        sheet.media = "all";
      }
      if (save || next !== active) {
        remember(next);
      }
    }

    function failed() {
      sheet.disabled = true;
      if (!previous.sheet) {
        // Both stylesheets failed. Leave retries to the user.
        return;
      }
      previous.media = "all";
      const fallback = next === "studio" ? "default" : "studio";
      setTheme(fallback);
      reportFailure(fallback);
    }

    if (recovering) {
      delete sheet.dataset.fallback;
      reportFailure(next);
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
      // A cancelled switch can finish loading off-screen for the next selection.
      sheet.onerror = () => {
        sheet.disabled = true;
      };
    };
  }, [target, save]);

  return { theme, select };
}

export function ThemePicker({ theme, select }: ReturnType<typeof useTheme>) {
  return (
    <Select
      aria-label="Theme"
      items={themes}
      placeholder="Theme"
      value={theme ?? null}
      className="ml-auto w-24 md:ml-0 md:w-full"
      onValueChange={(value) => {
        if (value) {
          select(value);
        }
      }}
    />
  );
}
