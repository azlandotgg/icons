'use client';

import { Tooltip } from '@base-ui/react/tooltip';
import type { ReactNode } from 'react';
import { useSettings } from '@/hooks/use-settings';

export function RelatedIcon({ name, children }: { name: string; children: ReactNode }) {
  const [{ showNames, showTooltips }] = useSettings();
  const link = (
    <a
      href={`/icons/${name}`}
      aria-label={name}
      className="group flex min-h-[72px] min-w-0 flex-col items-center justify-center gap-3 rounded-xl bg-ink/4 px-2 py-4 hover:bg-ink/8"
    >
      {children}
      {showNames && (
        <span className="w-full text-center text-xs leading-4 text-muted truncate group-hover:text-ink">{name}</span>
      )}
    </a>
  );
  if (showNames || !showTooltips) return link;
  return (
    <Tooltip.Root>
      <Tooltip.Trigger render={link} delay={0} />
      <Tooltip.Portal>
        <Tooltip.Positioner side="top" sideOffset={7} collisionPadding={8} className="z-30">
          <Tooltip.Popup className="rounded-lg bg-ink px-2.5 py-1.5 text-xs text-bg shadow-popover">
            {name}
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
