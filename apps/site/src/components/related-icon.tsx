'use client';

import { AzlanIconProvider } from '@azlan-icons/react';
import { Tooltip } from '@base-ui/react/tooltip';
import { type ReactNode, useContext } from 'react';
import { SharedSettings, useSettings } from '@/hooks/use-settings';
import { iconUrl, type Variant } from '@/lib/icons/icon';

type Suggestion = { name: string; outline: ReactNode; filled: ReactNode };

export function RelatedIcons({ icons }: { icons: Suggestion[] }) {
  const [{ size, strokeWidth, color, accent, dim, mode, showNames, showTooltips }] = useSettings();
  const shared = useContext(SharedSettings);
  const variants: Variant[] = mode === 'both' ? ['outline', 'filled'] : [mode];
  const cells = icons
    .flatMap((icon) => variants.filter((variant) => icon[variant]).map((variant) => ({ icon, variant })))
    .slice(0, 12);
  return (
    <section className="mt-8 sm:mt-10">
      <h2 className="mb-3.5 text-[15px] font-medium tracking-tight">Related icons</h2>
      <AzlanIconProvider
        size={size}
        strokeWidth={strokeWidth}
        color={color ?? undefined}
        accentColor={accent ?? undefined}
        dimOpacity={dim}
      >
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
          {cells.map(({ icon, variant }) => {
            const href = iconUrl(icon.name, variant);
            const label = variant === 'filled' ? `${icon.name} (filled)` : icon.name;
            const params = new URLSearchParams();
            if (shared) {
              params.set('size', String(size));
              params.set('stroke', String(strokeWidth));
              params.set('dim', String(dim));
              if (color) params.set('color', color.slice(1));
              if (accent) params.set('accent', accent.slice(1));
            }
            const link = (
              <a
                key={label}
                href={shared ? `${href}${variant === 'filled' ? '&' : '?'}${params}` : href}
                aria-label={label}
                className={`group flex min-w-0 flex-col items-center justify-center gap-3 rounded-[11px] bg-ink/4 text-(--icon-default) outline-none hover:bg-ink/9 focus-visible:ring-2 focus-visible:ring-guide focus-visible:ring-inset active:bg-ink/12 dark:bg-ink/6 dark:hover:bg-ink/12 ${showNames ? 'h-[100px]' : 'h-[72px]'}`}
              >
                {icon[variant]}
                {showNames && (
                  <span className="w-full px-1 text-center text-xs leading-4 text-muted truncate group-hover:text-ink">
                    {icon.name}
                  </span>
                )}
              </a>
            );
            if (showNames || !showTooltips) return link;
            return (
              <Tooltip.Root key={label}>
                <Tooltip.Trigger render={link} delay={0} />
                <Tooltip.Portal>
                  <Tooltip.Positioner side="top" sideOffset={7} collisionPadding={8} className="z-30">
                    <Tooltip.Popup className="rounded-lg bg-ink px-2.5 py-1.5 text-xs text-bg shadow-popover">
                      {label}
                    </Tooltip.Popup>
                  </Tooltip.Positioner>
                </Tooltip.Portal>
              </Tooltip.Root>
            );
          })}
        </div>
      </AzlanIconProvider>
    </section>
  );
}
