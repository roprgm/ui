"use client";

import { Button } from "@roprgm/ui/button";
import { CopyButton } from "@roprgm/ui/copy-button";
import { IconButton } from "@roprgm/ui/icon-button";
import { Input } from "@roprgm/ui/input";
import { Section } from "@roprgm/ui/section";
import { Select } from "@roprgm/ui/select";
import { Separator } from "@roprgm/ui/separator";
import { Slider } from "@roprgm/ui/slider";
import { Toggle, ToggleGroup } from "@roprgm/ui/toggle-group";
import { useState } from "react";
import { EyeIcon } from "@/ui/icons";

const fonts = [
  { value: '"Geist Variable", sans-serif', label: "Geist" },
  { value: "Georgia, serif", label: "Georgia" },
  { value: "monospace", label: "Mono" },
];

const defaultSize = 32;

export default function TitleEditor() {
  const [title, setTitle] = useState("Northern Lights");
  const [font, setFont] = useState(fonts[0].value);
  const [size, setSize] = useState(38);
  const [align, setAlign] = useState<"left" | "center" | "right">("center");
  const [bold, setBold] = useState(true);
  const [italic, setItalic] = useState(false);
  const [visible, setVisible] = useState(true);
  const weight = bold ? 700 : 400;
  const style = italic ? "italic" : "normal";
  const css = `font: ${style} ${weight} ${size}px/1.1 ${font};\ntext-align: ${align};`;

  return (
    <div className="mx-auto max-w-lg py-3 @sm:px-3">
      <div className="material-panel">
        <Section className="flex-row items-center">
          <h3 className="flex-1 font-semibold">Title editor</h3>
          <IconButton
            label="Show title"
            className="studio-pad aria-pressed:bg-control-hover [--studio-light:var(--color-success)]"
            aria-pressed={visible}
            onClick={() => setVisible(!visible)}
          >
            <EyeIcon />
          </IconButton>
        </Section>
        <Separator />
        <Section>
          <div className="grid min-h-36 items-center rounded-md p-4 material-field">
            {visible && (
              <p
                className="leading-[1.1] wrap-anywhere"
                style={{
                  fontFamily: font,
                  fontSize: size,
                  fontWeight: weight,
                  fontStyle: style,
                  textAlign: align,
                }}
              >
                {title}
              </p>
            )}
          </div>
          <div className="flex gap-1.5">
            <Input
              aria-label="Title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
            <Select
              raised
              aria-label="Typeface"
              className="w-28 shrink-0"
              items={fonts}
              value={font}
              onValueChange={(value) => value && setFont(value)}
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            <ToggleGroup aria-label="Alignment" className="mr-auto">
              {(["left", "center", "right"] as const).map((side) => (
                <Toggle
                  key={side}
                  name="alignment"
                  className="capitalize"
                  checked={align === side}
                  onChange={() => setAlign(side)}
                >
                  {side}
                </Toggle>
              ))}
            </ToggleGroup>
            <Button
              className="studio-pad aria-pressed:bg-control-hover"
              aria-pressed={bold}
              onClick={() => setBold(!bold)}
            >
              Bold
            </Button>
            <Button
              className="studio-pad aria-pressed:bg-control-hover"
              aria-pressed={italic}
              onClick={() => setItalic(!italic)}
            >
              Italic
            </Button>
          </div>
          <Slider
            label="Size"
            min={12}
            max={64}
            defaultValue={defaultSize}
            value={size}
            onChange={setSize}
            format={(value) => `${value}px`}
          />
        </Section>
        <Separator />
        <Section className="flex-row justify-end gap-1.5">
          <Button
            disabled={size === defaultSize}
            onClick={() => setSize(defaultSize)}
          >
            Reset size
          </Button>
          <CopyButton variant="primary" value={css}>
            Copy CSS
          </CopyButton>
        </Section>
      </div>
    </div>
  );
}
