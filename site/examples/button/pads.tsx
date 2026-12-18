"use client";

import { Button } from "@roprgm/ui/button";
import { useState } from "react";

export default function Pads() {
  const [grid, setGrid] = useState(true);
  const [snap, setSnap] = useState(false);
  return (
    <>
      <Button
        className="studio-pad aria-pressed:bg-control-hover"
        aria-pressed={grid}
        onClick={() => setGrid(!grid)}
      >
        Grid
      </Button>
      <Button
        className="studio-pad aria-pressed:bg-control-hover"
        aria-pressed={snap}
        onClick={() => setSnap(!snap)}
      >
        Snap
      </Button>
    </>
  );
}
