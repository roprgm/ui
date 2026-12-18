"use client";

import { Button } from "@roprgm/ui/button";
import { useState } from "react";

// Also show the selection when this example uses the default theme.
const pad =
  "studio-pad aria-pressed:inset-ring-1 aria-pressed:inset-ring-foreground/50 forced-colors:aria-pressed:outline";

export default function Pads() {
  const [grid, setGrid] = useState(true);
  const [snap, setSnap] = useState(false);
  return (
    <>
      <Button
        className={pad}
        aria-pressed={grid}
        onClick={() => setGrid(!grid)}
      >
        Grid
      </Button>
      <Button
        className={pad}
        aria-pressed={snap}
        onClick={() => setSnap(!snap)}
      >
        Snap
      </Button>
    </>
  );
}
