'use client';

import { SlidersIcon, XIcon } from '@azlan-icons/react';
import { Drawer } from '@base-ui/react/drawer';
import { Switch } from '@base-ui/react/switch';
import type { ReactNode } from 'react';
import { useMobile } from '@/hooks/use-mobile';
import { DEFAULTS, DIM_RANGE, useSettings } from '@/hooks/use-settings';
import { Button } from './ui/button';
import { ColorPicker } from './ui/color-picker';
import { HelpTip } from './ui/help-tip';
import { Slider } from './ui/slider';
import './customize-panel.css';
import './ui/panel-drawer.css';

const headerAction =
  'inline-flex h-8 items-center justify-center text-muted transition-colors hover:bg-ink/5 hover:text-ink focus-visible:outline-guide';

export function CustomizePanel({ children, onReset }: { children: ReactNode; onReset: () => void }) {
  const mobile = useMobile();
  const [{ showNames, showTooltips }, update] = useSettings();
  return (
    <Drawer.Root swipeDirection={mobile ? 'down' : 'right'}>
      <Drawer.Trigger render={<Button variant="toolbar" aria-label="Customize" className="group/customize" />}>
        <SlidersIcon
          size={18}
          aria-hidden
          className="transition-colors group-data-popup-open/customize:text-(--logo-color) group-focus-visible/customize:text-(--logo-color)"
        />
        <span className="hidden sm:inline">Customize</span>
      </Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Backdrop className="panel-backdrop drawer-backdrop fixed inset-0 z-40" />
        <Drawer.Viewport className="fixed inset-0 z-50 flex items-end justify-end sm:p-3">
          <Drawer.Popup className="customize-surface panel-drawer flex w-full flex-col bg-paper text-ink outline-none">
            <div className="mx-auto mt-3 h-1 w-10 shrink-0 rounded-full bg-ink/15 sm:hidden" aria-hidden />
            <div className="flex shrink-0 items-center gap-2 border-b border-line px-5 py-3 sm:pr-3">
              <Drawer.Title className="font-semibold text-base tracking-tight">Customize</Drawer.Title>
              <button
                type="button"
                onClick={() => {
                  onReset();
                  update({ showNames: DEFAULTS.showNames, showTooltips: DEFAULTS.showTooltips });
                }}
                className={`${headerAction} ml-auto rounded-md px-2 text-[13px]`}
              >
                Reset
              </button>
              {mobile ? (
                <Drawer.Close className="-mr-2 rounded-lg px-2 py-2 font-medium text-sm">Done</Drawer.Close>
              ) : (
                <Drawer.Close aria-label="Close customization" className={`${headerAction} w-8 rounded-full`}>
                  <XIcon size={16} aria-hidden />
                </Drawer.Close>
              )}
            </div>
            <Drawer.Content className="customize-controls panel-tabs min-h-0 overflow-y-auto overscroll-contain px-5 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
              {children}
              <div className="mt-6 grid gap-1 border-t border-line pt-4">
                <DisplaySwitch
                  label="Show icon names"
                  checked={showNames}
                  onChange={(value) => update({ showNames: value })}
                />
                <DisplaySwitch
                  label="Show tooltips"
                  checked={!showNames && showTooltips}
                  disabled={showNames}
                  onChange={(value) => update({ showTooltips: value })}
                />
              </div>
            </Drawer.Content>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

export function Control({
  label,
  help,
  children,
  className = '',
}: {
  label: string;
  help?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex min-h-9 items-center justify-between gap-3 ${className}`}>
      <div className="flex items-center gap-1.5">
        <span className="text-[13px] font-medium">{label}</span>
        {help && <HelpTip label={label}>{help}</HelpTip>}
      </div>
      {children}
    </div>
  );
}

export function AppearanceControls({
  icon,
  previewColor,
}: {
  icon?: { filled: boolean; dim: boolean; accent: boolean };
  previewColor?: string;
}) {
  const [{ size, strokeWidth, color, dim, accent }, update] = useSettings();
  return (
    <>
      <div className={`mb-6 flex flex-col gap-4 border-b border-line pb-6 ${!icon ? 'mt-6 border-t pt-6' : ''}`}>
        <Slider
          label="Size"
          unit="px"
          value={size}
          onValueChange={(next) => update({ size: next })}
          min={16}
          max={40}
          step={4}
        />
        {icon?.filled !== true && (
          <Slider
            label="Stroke width"
            unit="px"
            value={strokeWidth}
            onValueChange={(next) => update({ strokeWidth: next })}
            min={1}
            max={2}
            step={0.25}
          />
        )}
        {(!icon || icon.dim) && (
          <Slider
            label="Dim opacity"
            unit="%"
            help="Controls how visible inactive parts are, like the outer bars of a weak Wi-Fi signal."
            value={dim}
            onValueChange={(next) => update({ dim: Math.round(next * 100) / 100 })}
            {...DIM_RANGE}
          />
        )}
      </div>
      <div className="customize-filters">
        <Control label="Color">
          <ColorPicker label="Color" value={color} onValueChange={(next) => update({ color: next })} />
        </Control>
        {(!icon || icon.accent) && (
          <Control label="Accent" help="Color of corner modifiers. Built-in symbols keep the icon color.">
            <ColorPicker
              label="Accent"
              value={previewColor ?? accent}
              onValueChange={(next) => update({ accent: next })}
            />
          </Control>
        )}
      </div>
    </>
  );
}

function DisplaySwitch({
  label,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <Switch.Root
      checked={checked}
      disabled={disabled}
      onCheckedChange={onChange}
      className="flex min-h-9 cursor-pointer items-center justify-between rounded-md font-medium outline-none focus-visible:ring-2 focus-visible:ring-guide data-disabled:cursor-default data-disabled:opacity-45"
    >
      {label}
      <span className={`flex h-5 w-8 rounded-full p-0.5 transition-colors ${checked ? 'bg-ink' : 'bg-ink/25'}`}>
        <Switch.Thumb className="size-4 rounded-full bg-paper shadow-sm transition-transform data-checked:translate-x-3 motion-reduce:transition-none" />
      </span>
    </Switch.Root>
  );
}
