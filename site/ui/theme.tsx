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
      (studio.sheet?.media.mediaText ?? studio.media) === "all"
        ? "studio"
        : "default";
    const recovering = stylesheet(active).hasAttribute("data-fallback");
    const next = recovering ? active : (target ?? active);
    const link = stylesheet(next);
    const previous = stylesheet(next === "studio" ? "default" : "studio");

    function loaded() {
      // Changing link.media refetches the stylesheet in WebKit. Switch the loaded rules.
      if (!link.sheet) {
        return;
      }
      if (previous.sheet) {
        previous.sheet.media.mediaText = "not all";
      }
      link.sheet.media.mediaText = "all";
      if (save || next !== active) {
        remember(next);
      }
    }

    function failed() {
      link.disabled = true;
      if (!previous.sheet) {
        // Both stylesheets failed. Leave retries to the user.
        return;
      }
      const fallback = next === "studio" ? "default" : "studio";
      setTheme(fallback);
      reportFailure(fallback);
    }

    if (recovering) {
      delete link.dataset.fallback;
      if (link.disabled) {
        toast.add({
          title: "Styles unavailable. Reload to retry.",
          priority: "high",
        });
        return;
      }
      reportFailure(next);
      return;
    }
    setTheme(next);
    if (!link.disabled && link.sheet) {
      loaded();
      return;
    }

    link.onload = loaded;
    link.onerror = failed;
    link.disabled = false;
    return () => {
      link.onload = null;
      // A cancelled switch can finish loading off-screen for the next selection.
      link.onerror = () => {
        link.disabled = true;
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
