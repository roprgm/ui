"use client";

import { Button } from "@roprgm/ui/button";
import { useState } from "react";

// Also show the selection when this example uses the default theme.
const pad =
  "studio-pad relative aria-pressed:after:absolute aria-pressed:after:inset-x-1.5 aria-pressed:after:bottom-0.5 aria-pressed:after:border-b-2";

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
