'use client';

import type { AzlanIcon } from '@azlan-icons/react';
import { SearchIcon, XSmallIcon } from '@azlan-icons/react';
import { Input } from '@base-ui/react/input';
import { Tooltip } from '@base-ui/react/tooltip';
import { useWindowVirtualizer } from '@tanstack/react-virtual';
import { type CSSProperties, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { clearRecent, useRecent } from '@/hooks/use-recent';
import { DEFAULTS, useSettings } from '@/hooks/use-settings';
import { componentName, iconsOf } from '@/lib/icons/components';
import { type IconEntry, iconUrl, type Variant } from '@/lib/icons/icon';
import { requestIconUrl } from '@/lib/site';
import { AppearanceControls, Control, CustomizePanel } from './customize-panel';
import { IconDetail } from './icon-detail';
import { Tabs } from './ui/tabs';

type Sort = 'name' | 'newest' | 'recent';

type GridCell = { entry: IconEntry; variant: Variant; Icon: AzlanIcon };

export function IconGrid({ entries, sources }: { entries: IconEntry[]; sources: Record<string, string> }) {
  const recent = useRecent();
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if (
        event.key !== '/' ||
        event.defaultPrevented ||
        event.isComposing ||
        event.repeat ||
        event.metaKey ||
        event.altKey ||
        event.ctrlKey
      )
        return;
      if (
        event.target instanceof Element &&
        event.target.closest('input, textarea, select, [contenteditable], [role="slider"]')
      )
        return;
      if (document.querySelector('[role="dialog"], [role="menu"]')) return;
      event.preventDefault();
      searchRef.current?.focus();
      searchRef.current?.select();
    }
    window.addEventListener('keydown', focusSearch);
    return () => window.removeEventListener('keydown', focusSearch);
  }, []);
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState<Sort>('name');
  const [{ mode, showNames, showTooltips, size, strokeWidth, color, accent, dim }, update] = useSettings();
  const [detailVariant, setDetailVariant] = useState<Variant>('outline');
  const [selected, setSelected] = useState<IconEntry | null>(null);
  // Kept apart from `selected` so the dialog still has its content while it fades out.
  const [open, setOpen] = useState(false);

  const searchPlaceholder = `Search ${Object.keys(sources).length} icons`;
  const cssVariables = {
    ...(accent && { '--azlan-icons-accent': accent }),
    ...(dim !== 0.35 && { '--azlan-icons-dim-opacity': dim }),
  } as CSSProperties;

  function resetControls() {
    const { mode, size, strokeWidth, dim, color, accent } = DEFAULTS;
    update({ mode, size, strokeWidth, dim, color, accent });
    setSort('name');
    setCategory('');
  }

  const q = query.trim().toLowerCase();
  const categories = useMemo(
    () => [...new Set(entries.flatMap((e) => e.categories ?? [e.category]))].sort(),
    [entries],
  );
  const visible = useMemo(() => {
    const matches = entries.filter((e) => {
      const groups = e.categories ?? [e.category];
      return (
        (!category || groups.includes(category)) &&
        (!q || [e.name, ...groups, ...e.keywords].some((term) => term.includes(q)))
      );
    });
    if (sort === 'recent') {
      const order = new Map(recent.map((name, index) => [name, index]));
      return matches.sort(
        (a, b) =>
          (order.get(a.name) ?? recent.length) - (order.get(b.name) ?? recent.length) || a.name.localeCompare(b.name),
      );
    }
    return matches.sort(
      (a, b) =>
        (sort === 'newest' ? Date.parse(b.createdAt) - Date.parse(a.createdAt) : 0) || a.name.localeCompare(b.name),
    );
  }, [entries, q, category, sort, recent]);

  const cells = useMemo(
    () =>
      visible.flatMap((entry) => {
        const { outline, filled } = iconsOf(entry);
        const variants: GridCell[] = [];
        if (mode !== 'filled' && outline) variants.push({ entry, variant: 'outline', Icon: outline });
        if (mode !== 'outline' && filled) variants.push({ entry, variant: 'filled', Icon: filled });
        return variants;
      }),
    [visible, mode],
  );

  const listRef = useRef<HTMLDivElement>(null);
  const [{ width, top, mobile }, setBox] = useState({ width: 0, top: 0, mobile: false });
  const measure = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    setBox({
      width: list.clientWidth,
      top: list.getBoundingClientRect().top + window.scrollY,
      mobile: window.matchMedia('(max-width: 639px)').matches,
    });
  }, []);
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [measure]);

  const columns = mobile ? 3 : Math.max(2, Math.min(9, Math.floor((width + 10) / 136)));
  const virtualizer = useWindowVirtualizer({
    count: Math.ceil(cells.length / columns),
    estimateSize: () => (showNames ? 110 : 82),
    getItemKey: useCallback((index: number) => (showNames ? `named-${index}` : index), [showNames]),
    overscan: 4,
    scrollMargin: top,
  });

  const [tooltip] = useState(() => Tooltip.createHandle<{ name: string; variant: Variant }>());
  const detail = selected ? iconsOf(selected) : null;

  const restoreScroll = useRef<number | null>(null);
  useEffect(() => {
    function restore() {
      const state = window.history.state;
      const entry = entries.find((item) => item.name === state?.iconModal);
      if (entry) {
        setQuery(state.query);
        setCategory(state.category);
        setSort(state.sort);
        restoreScroll.current = state.scrollY;
        setSelected(entry);
        setDetailVariant(state.variant);
      }
      setOpen(Boolean(entry));
    }
    restore();
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, [entries]);

  useLayoutEffect(() => {
    if (!open || !width || restoreScroll.current == null) return;
    window.scrollTo(0, restoreScroll.current);
    restoreScroll.current = null;
  }, [width, open]);

  function showDetail(entry: IconEntry, variant: Variant) {
    const { outline, filled } = iconsOf(entry);
    const shown = !outline || (filled && variant === 'filled') ? 'filled' : 'outline';
    const state = {
      iconModal: entry.name,
      variant,
      query,
      category,
      sort,
      scrollY: open ? window.history.state?.scrollY : window.scrollY,
    };
    if (open) window.history.replaceState(state, '', iconUrl(entry.name, shown));
    else window.history.pushState(state, '', iconUrl(entry.name, shown));
    setSelected(entry);
    setDetailVariant(variant);
    setOpen(true);
  }

  function navigateDetail(direction: -1 | 1) {
    // Regular and Filled are adjacent in the grid. Visit each name once.
    const index = cells.findIndex(({ entry }) => entry.name === selected?.name);
    if (index < 0) return;
    for (let step = 1; step < cells.length; step++) {
      const next = cells[(index + direction * step + cells.length) % cells.length];
      if (!next || next.entry.name === selected?.name) continue;
      showDetail(next.entry, detailVariant);
      return;
    }
  }

  const renderCell = (entry: IconEntry, variant: Variant, Icon: AzlanIcon) => {
    const label = variant === 'filled' ? `${entry.name} (filled)` : entry.name;
    return (
      <Tooltip.Trigger
        key={label}
        type="button"
        handle={tooltip}
        payload={{ name: entry.name, variant }}
        delay={0}
        onClick={() => showDetail(entry, variant)}
        aria-label={label}
        className="group flex min-w-0 flex-col items-center justify-center gap-3 rounded-[11px] bg-ink/4 text-(--icon-default) outline-none hover:bg-ink/9 focus-visible:ring-2 focus-visible:ring-guide focus-visible:ring-inset active:bg-ink/12 dark:bg-ink/6 dark:hover:bg-ink/12"
      >
        <Icon size={size} strokeWidth={strokeWidth} color={color ?? undefined} />
        {showNames && (
          <span className="w-full px-1 text-center text-xs leading-4 text-muted truncate group-hover:text-ink">
            {entry.name}
          </span>
        )}
      </Tooltip.Trigger>
    );
  };

  return (
    <>
      <div className="flex h-12 gap-2">
        <div className="relative flex min-w-0 flex-1 items-center overflow-hidden rounded-xl border border-line bg-paper transition hover:not-focus-within:border-grid-strong focus-within:border-guide focus-within:ring-4 focus-within:ring-guide/15">
          <SearchIcon
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted/60"
          />
          <Input
            ref={searchRef}
            type="search"
            value={query}
            onValueChange={setQuery}
            aria-keyshortcuts="/"
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
                return;
              if (event.key === 'Enter' && cells[0]) {
                event.preventDefault();
                showDetail(cells[0].entry, cells[0].variant);
              }
              if (event.key === 'Escape') {
                event.preventDefault();
                if (query) setQuery('');
                else searchRef.current?.blur();
              }
            }}
            placeholder={searchPlaceholder}
            aria-label="Search icons"
            // iOS zooms into any field under 16px. The field is 16px and scaled to the 14px used by the buttons, so it stays put.
            className={`h-[114.2857%] w-[114.2857%] shrink-0 origin-left scale-[0.875] bg-transparent ${query ? 'pr-16' : 'pr-2'} pl-12 text-base text-ink outline-none placeholder:text-muted/60 [&::-webkit-search-cancel-button]:appearance-none`}
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setQuery('');
                searchRef.current?.focus();
              }}
              className="absolute top-1/2 right-1 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted outline-none before:absolute before:-inset-1.5 before:content-[''] hover:bg-ink/6 hover:text-ink focus-visible:ring-2 focus-visible:ring-guide"
            >
              <XSmallIcon aria-hidden />
            </button>
          )}
        </div>
        <CustomizePanel onReset={resetControls}>
          <div className="mb-2 text-[13px] font-medium">Icon style</div>
          <Tabs
            aria-label="Style"
            value={mode}
            onValueChange={(next) => update({ mode: next })}
            items={[
              { value: 'outline', label: 'Regular' },
              { value: 'filled', label: 'Filled' },
              { value: 'both', label: 'Both' },
            ]}
          />
          <div className="customize-filters">
            <Control label="Category">
              <div className="relative">
                <select
                  aria-label="Category"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className="customize-select"
                >
                  <option value="">All categories</option>
                  {categories.map((name) => (
                    <option key={name} value={name}>
                      {name.charAt(0).toUpperCase() + name.slice(1)}
                    </option>
                  ))}
                </select>
                <svg
                  viewBox="0 0 20 20"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-muted"
                >
                  <path d="M5.5 8l4.5 4.5L14.5 8" />
                </svg>
              </div>
            </Control>
            <Control label="Sort by">
              <div className="relative">
                <select
                  aria-label="Sort icons"
                  value={sort}
                  onChange={(event) => setSort(event.target.value as Sort)}
                  className="customize-select"
                >
                  <option value="name">Name</option>
                  <option value="newest">Newest</option>
                  <option value="recent">Recently used</option>
                </select>
                <svg
                  viewBox="0 0 20 20"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-muted"
                >
                  <path d="M5.5 8l4.5 4.5L14.5 8" />
                </svg>
              </div>
            </Control>
          </div>
          {sort === 'recent' && recent.length > 0 && (
            <button
              type="button"
              onClick={clearRecent}
              className="mt-2 block ml-auto h-8 text-xs text-muted hover:text-ink"
            >
              Clear recent history
            </button>
          )}
          <AppearanceControls />
        </CustomizePanel>
      </div>
      <div className="mt-5 min-w-0">
        <div
          ref={listRef}
          style={{ ...cssVariables, height: width > 0 ? virtualizer.getTotalSize() : undefined }}
          className="relative"
        >
          {width === 0 && (
            <div
              aria-hidden="true"
              className="grid h-dvh grid-cols-3 content-start gap-2.5 overflow-hidden sm:grid-cols-[repeat(auto-fit,minmax(126px,1fr))]"
            >
              {Array.from({ length: 216 }, (_, i) => (
                <div
                  // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders
                  key={i}
                  className="h-[72px] animate-pulse rounded-[11px] bg-ink/5 motion-reduce:animate-none"
                />
              ))}
            </div>
          )}
          {width > 0 &&
            virtualizer.getVirtualItems().map((row) => (
              <div
                key={row.key}
                className="absolute top-0 left-0 grid w-full"
                style={{
                  height: row.size - 10,
                  gap: 10,
                  gridTemplateColumns: `repeat(${columns},minmax(0,1fr))`,
                  transform: `translateY(${row.start - top}px)`,
                }}
              >
                {cells
                  .slice(row.index * columns, (row.index + 1) * columns)
                  .map(({ entry, variant, Icon }) => renderCell(entry, variant, Icon))}
              </div>
            ))}
        </div>
        <Tooltip.Root handle={tooltip} disabled={open || showNames || !showTooltips}>
          {({ payload }) => (
            <Tooltip.Portal>
              <Tooltip.Positioner side="top" sideOffset={7} collisionPadding={8} className="z-30">
                <Tooltip.Popup className="flex items-center gap-2 rounded-lg bg-ink px-2.5 py-1.5 text-xs text-bg shadow-popover">
                  {payload?.name}
                  {payload?.variant === 'filled' && <span className="text-bg/65">Filled</span>}
                </Tooltip.Popup>
              </Tooltip.Positioner>
            </Tooltip.Portal>
          )}
        </Tooltip.Root>
        {cells.length === 0 && (
          <div className="flex flex-col items-center gap-6 py-20 text-center">
            <div className="flex flex-col gap-2">
              <p className="font-medium text-ink text-xl tracking-tight sm:text-2xl">No icons found</p>
              <p className="text-muted text-sm">Try another keyword or change your filters.</p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <a
                className="inline-flex h-9 items-center rounded-lg bg-ink px-3 text-sm text-bg"
                href={requestIconUrl(query)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Request an icon
              </a>
              {q && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="inline-flex h-9 items-center rounded-xl button-outline px-5 text-ink text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-guide focus-visible:ring-offset-2 focus-visible:ring-offset-bg active:opacity-75"
                >
                  Clear search
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <IconDetail
        entry={selected}
        open={open}
        canExpand
        onClose={() => {
          setOpen(false);
          if (window.history.state?.iconModal) window.history.back();
        }}
        onNavigate={navigateDetail}
        variant={detailVariant}
        onVariantChange={(variant) => selected && showDetail(selected, variant)}
        outline={detail?.outline}
        filled={detail?.filled}
        componentName={selected ? componentName(selected.name) : ''}
        sources={sources}
        size={size}
        strokeWidth={strokeWidth}
        color={color}
        accent={accent}
        dim={dim}
        style={cssVariables}
      />
    </>
  );
}
