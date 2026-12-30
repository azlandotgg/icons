'use client';

import { CircleHelpIconFilled } from '@azlan-icons/react';
import { Popover } from '@base-ui/react/popover';

/**
 * A small help icon after a label that opens a one-line explanation. Works on tap as well as click. It is faded with
 * opacity, not a see-through color: a filled icon is a fill plus a stroke on the same edge, and a see-through color
 * would show where the two overlap as a darker ring.
 */
export function HelpTip({ label, children }: { label: string; children: string }) {
  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label={`About ${label}`}
        className="relative -my-2 flex h-9 items-center text-muted opacity-60 outline-none transition-opacity after:absolute after:inset-y-0 after:-inset-x-2 after:content-[''] hover:opacity-100 focus-visible:opacity-100 data-popup-open:opacity-100"
      >
        <CircleHelpIconFilled size={16} aria-hidden />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="top" sideOffset={6} collisionPadding={12} className="z-50">
          <Popover.Popup className="max-w-64 rounded-lg bg-ink px-3 py-2 shadow-popover text-[12px] text-bg leading-snug outline-none popup-motion">
            {children}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
