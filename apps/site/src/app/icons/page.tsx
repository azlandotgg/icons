import { CaretRightIcon } from '@azlan-icons/react';
import meta from '@icons/icons.json';
import type { Metadata } from 'next';
import { IconGrid } from '@/components/icon-grid';
import { sources } from '@/lib/icons/catalog';
import { ICON_TOTAL } from '@/lib/icons/icon-total';
import { pageMetadata, SITE_NAME } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  title: `Browse and customize free SVG icons - ${SITE_NAME}`,
  description: `Search ${ICON_TOTAL} icons by name or category. Adjust size, stroke and color, then copy the SVG or component code, or download a PNG.`,
  path: '/icons',
});

export default function IconsPage() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 pt-8 pb-24 sm:px-6 sm:pt-12 dark:[--grid:#1e1e1e]">
      <div aria-hidden="true" className="fixed inset-0 -z-10 bg-bg" />
      <h1 className="sr-only">All {ICON_TOTAL} azlan/icons</h1>
      <IconGrid entries={meta} sources={sources} />
      <details className="group/index mt-10 border-t border-line pt-5 text-sm text-muted">
        <summary className="flex w-fit cursor-pointer list-none items-center gap-2 hover:text-ink [&::-webkit-details-marker]:hidden">
          <CaretRightIcon
            size={16}
            aria-hidden
            className="transition-transform group-open/index:rotate-90 motion-reduce:transition-none"
          />
          Icon index
        </summary>
        <div className="mt-5 columns-2 sm:columns-3 lg:columns-5">
          {[...meta]
            .sort((a, b) => a.name.localeCompare(b.name))
            .map(({ name }) => (
              <a
                key={name}
                href={`/icons/${name}`}
                className="block break-inside-avoid wrap-anywhere py-1.5 hover:text-ink"
              >
                {name}
              </a>
            ))}
        </div>
      </details>
    </main>
  );
}
