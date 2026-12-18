import { Select } from "@roprgm/ui/select";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import studio from "../studio.css?url";

const themes = [
  { value: "default", label: "Default" },
  { value: "studio", label: "Studio" },
];

export function useThemePicker() {
  const [params, setParams] = useSearchParams();
  const [theme, setTheme] = useState("default");
  const requested = params.get("theme");

  useEffect(() => {
    let value = requested;
    try {
      if (value === "studio" || value === "default") {
        localStorage.setItem("theme", value);
      } else {
        value = localStorage.getItem("theme");
      }
    } catch {
      // The URL still works when storage is blocked.
    }
    if (value === "studio" || value === "default") {
      setTheme(value);
    }
  }, [requested]);

  useEffect(() => {
    if (theme !== "studio") {
      return;
    }
    const sheet = document.querySelector<HTMLLinkElement>(
      'link[rel="stylesheet"]',
    );
    if (!sheet) {
      return;
    }
    const original = sheet.href;
    sheet.href = studio;
    return () => {
      sheet.href = original;
    };
  }, [theme]);

  return (
    <Select
      aria-label="Theme"
      items={themes}
      value={theme}
      className="ml-auto w-24 md:ml-0 md:w-full"
      onValueChange={(value) => {
        if (value) {
          const next = new URLSearchParams(params);
          next.set("theme", value);
          setParams(next, { replace: true, preventScrollReset: true });
        }
      }}
    />
  );
}
