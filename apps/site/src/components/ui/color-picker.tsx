'use client';

import { Input } from '@base-ui/react/input';
import { Popover } from '@base-ui/react/popover';
import { Slider } from '@base-ui/react/slider';
import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from 'react';

type Hsv = [h: number, s: number, v: number];

const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));
const START: Hsv = [220, 0.85, 0.95];

function hsvToHex([h, s, v]: Hsv): string {
  const channel = (n: number) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  const hex = (x: number) =>
    Math.round(x * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${hex(channel(5))}${hex(channel(3))}${hex(channel(1))}`;
}

function hexToHsv(input: string): Hsv | null {
  let hex = input.trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(hex)) hex = [...hex].map((c) => c + c).join('');
  if (!/^[0-9a-f]{6}$/i.test(hex)) return null;
  const [r, g, b] = [0, 2, 4].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
  const max = Math.max(r, g, b);
  const delta = max - Math.min(r, g, b);
  let h = 0;
  if (delta) {
    if (max === r) h = ((g - b) / delta) % 6;
    else if (max === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
  }
  return [Math.round((((h * 60) % 360) + 360) % 360), max ? delta / max : 0, max];
}

interface ColorPickerProps {
  label: string;
  value: string | null;
  onValueChange: (value: string | null) => void;
}

export function ColorPicker({ label, value, onValueChange }: ColorPickerProps) {
  const [hsv, setHsv] = useState<Hsv>(() => (value && hexToHsv(value)) || START);
  const [draft, setDraft] = useState<string | null>(null);
  const area = useRef<HTMLButtonElement>(null);

  // Follow the value when it changes from outside, e.g. restored from storage after load.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only an outside change of `value` should resync
  useEffect(() => {
    if (!value || value.toLowerCase() === hsvToHex(hsv)) return;
    const parsed = hexToHsv(value);
    if (parsed) setHsv(parsed);
  }, [value]);

  const [h, s, v] = hsv;
  const shown = value ?? hsvToHex(hsv);

  const commit = (next: Hsv) => {
    setHsv(next);
    setDraft(null);
    onValueChange(hsvToHex(next));
  };

  const fromPointer = (event: PointerEvent<HTMLButtonElement>) => {
    const rect = area.current?.getBoundingClientRect();
    if (!rect) return;
    commit([h, clamp((event.clientX - rect.left) / rect.width), clamp(1 - (event.clientY - rect.top) / rect.height)]);
  };

  const onAreaKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const step = event.shiftKey ? 0.1 : 0.02;
    const move: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, step],
      ArrowDown: [0, -step],
    };
    const delta = move[event.key];
    if (!delta) return;
    event.preventDefault();
    commit([h, clamp(s + delta[0]), clamp(v + delta[1])]);
  };

  const commitHex = (text: string) => {
    const parsed = hexToHsv(text);
    if (parsed) commit(parsed);
    else setDraft(null);
  };

  return (
    <Popover.Root>
      <Popover.Trigger
        data-color-trigger=""
        aria-label={label}
        className="flex h-9 w-full items-center gap-3 rounded-lg inset-ring inset-ring-line bg-paper px-2 text-left text-sm outline-none transition hover:inset-ring-grid-strong focus-visible:ring-2 focus-visible:ring-guide data-popup-open:inset-ring-grid-strong"
      >
        <span
          className="relative flex size-5 shrink-0 items-center justify-center rounded-md border border-line"
          style={value ? { backgroundColor: value } : undefined}
        >
          {!value && <span className="h-px w-4 rotate-[-45deg] bg-muted" />}
        </span>
        <span className={`font-mono text-[13px] ${value ? '' : 'text-muted'}`}>
          {value ? value.toUpperCase() : 'Default'}
        </span>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Positioner sideOffset={8} align="start" className="z-50">
          <Popover.Popup className="customize-surface flex w-64 flex-col gap-4 rounded-2xl border border-line bg-paper p-4 shadow-popover text-ink outline-none popup-motion">
            <button
              type="button"
              ref={area}
              aria-label={`${label} saturation and brightness`}
              onKeyDown={onAreaKey}
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId);
                fromPointer(event);
              }}
              onPointerMove={(event) => event.buttons === 1 && fromPointer(event)}
              className="relative aspect-[4/3] w-full cursor-crosshair touch-none rounded-lg border border-line outline-none focus-visible:ring-2 focus-visible:ring-guide"
              style={{
                backgroundImage: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${h} 100% 50%))`,
              }}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.4)]"
                style={{ left: `${s * 100}%`, top: `${(1 - v) * 100}%`, backgroundColor: shown }}
              />
            </button>

            <Slider.Root
              value={h}
              onValueChange={(next) => commit([Array.isArray(next) ? (next[0] ?? h) : next, s, v])}
              min={0}
              max={360}
              step={1}
            >
              <Slider.Control className="flex w-full touch-none select-none items-center py-1">
                <Slider.Track
                  className="h-3 w-full select-none rounded-full border border-line"
                  style={{
                    backgroundImage: 'linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)',
                  }}
                >
                  <Slider.Thumb
                    aria-label={`${label} hue`}
                    className="h-5 w-2 select-none border-2 border-white bg-transparent shadow-[0_0_0_1px_rgb(0_0_0/0.4)] after:absolute after:-inset-3 after:content-[''] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-guide"
                  />
                </Slider.Track>
              </Slider.Control>
            </Slider.Root>

            <div className="flex items-center gap-2">
              <Input
                value={draft ?? shown.toUpperCase()}
                onValueChange={setDraft}
                onBlur={(event) => commitHex(event.currentTarget.value)}
                onKeyDown={(event) => event.key === 'Enter' && commitHex(event.currentTarget.value)}
                aria-label={`${label} hex`}
                spellCheck={false}
                className="h-9 min-w-0 flex-1 rounded-lg border border-line bg-paper px-2 font-mono text-[13px] uppercase outline-none transition hover:border-grid-strong focus:border-guide focus:ring-4 focus:ring-guide/15"
              />
              <button
                type="button"
                onClick={() => onValueChange(null)}
                disabled={!value}
                className="h-9 rounded-lg button-outline px-3 font-mono text-[13px] outline-none transition focus-visible:ring-2 focus-visible:ring-guide disabled:opacity-40"
              >
                currentColor
              </button>
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
