'use client';

import { Slider as BaseSlider } from '@base-ui/react/slider';
import { useId } from 'react';

interface SliderProps {
  label: string;
  value: number;
  onValueChange: (value: number) => void;
  min: number;
  max: number;
  step: number;
  help?: string;
  unit?: 'px' | '%';
  className?: string;
}

export function Slider({ label, value, onValueChange, min, max, step, help, unit, className = '' }: SliderProps) {
  const descriptionId = useId();
  const fraction = (value - min) / (max - min);
  return (
    <div className={className}>
      <BaseSlider.Root
        value={value}
        onValueChange={(next) => onValueChange(Array.isArray(next) ? (next[0] ?? value) : next)}
        min={min}
        max={max}
        step={step}
        className="flex flex-col gap-2 select-none"
      >
        <div className="relative isolate overflow-hidden" data-slider-field="" data-base-ui-swipe-ignore="">
          <BaseSlider.Control className="absolute inset-0 cursor-ew-resize touch-none">
            <BaseSlider.Track className="relative size-full">
              <BaseSlider.Indicator
                className="slider-fill"
                data-edge={fraction < (label === 'Size' ? 0.16 : 0.35) || fraction > 0.84}
              />
              <BaseSlider.Thumb
                aria-label={label}
                aria-describedby={help ? descriptionId : undefined}
                aria-valuetext={unit === '%' ? `${Math.round(value * 100)}%` : `${value}${unit ?? ''}`}
                className="h-full w-3 outline-none"
              />
            </BaseSlider.Track>
          </BaseSlider.Control>
          <div className="pointer-events-none relative flex h-full items-center gap-2 px-3">
            <BaseSlider.Label className="text-ink/80">{label}</BaseSlider.Label>
            <span aria-hidden="true" className="slider-ticks flex-1" />
            <span className="text-xs font-medium tabular-nums">
              {unit === '%' ? Math.round(value * 100) : value}
              {unit && <span className="ml-0.5 text-[11px] text-muted">{unit}</span>}
            </span>
          </div>
        </div>
      </BaseSlider.Root>
      {help && (
        <p id={descriptionId} className="mt-2 text-[11px] leading-4 text-muted">
          {help}
        </p>
      )}
    </div>
  );
}
