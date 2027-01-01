'use client';

import type { AzlanIcon } from '@azlan-icons/react';
import { MaximizeIcon, MoonIcon, SunIcon, XIcon } from '@azlan-icons/react';
import { useMobile } from '@/hooks/use-mobile';
import { rememberIcon } from '@/hooks/use-recent';
import './ui/panel-drawer.css';
import './icon-detail.css';
import { Dialog } from '@base-ui/react/dialog';
import { Drawer } from '@base-ui/react/drawer';
import Link from 'next/link';
import { type CSSProperties, type KeyboardEvent, type ReactNode, useEffect, useMemo, useState } from 'react';
import {
  type Background,
  DEFAULTS,
  type Format,
  readSharedSettings,
  SharedSettings,
  useSettings,
} from '@/hooks/use-settings';
import { copyPng, copyText } from '@/lib/clipboard';
import { downloadPng, downloadSvg } from '@/lib/download';
import { type IconEntry, iconUrl, type Variant } from '@/lib/icons/icon';
import {
  customizeSvg,
  prettySvg,
  type SvgSettings,
  toJsx,
  usesAccent,
  usesDim,
  withUniqueMaskId,
} from '@/lib/icons/svg';
import { AppearanceControls, CustomizePanel } from './customize-panel';
import { svgIcon } from './svg-icon';
import { ActionMenu } from './ui/action-menu';
import { type CodeTab, CodeTabs } from './ui/code-tabs';
import { type TabItem, Tabs } from './ui/tabs';

interface IconDetailProps {
  fullPage?: boolean;
  canExpand?: boolean;
  entry: IconEntry | null;
  open: boolean;
  onClose?: () => void;
  onNavigate?: (direction: -1 | 1) => void;
  variant: Variant;
  onVariantChange: (variant: Variant) => void;
  outline: AzlanIcon | undefined;
  filled: AzlanIcon | undefined;
  componentName: string;
  /** Source SVG files, keyed `{name}-outline` and `{name}-filled`. */
  sources: Record<string, string>;
  size: number;
  strokeWidth: number;
  color: string | null;
  accent: string | null;
  dim: number;
  style: CSSProperties;
}

const VARIANTS: TabItem<Variant>[] = [
  { value: 'outline', label: 'Regular' },
  { value: 'filled', label: 'Filled' },
];

const LARGE_PNG = [100, 256, 512];

const file = (name: string, shown: Variant, ext: string, px?: number) =>
  `${name}${shown === 'filled' ? '-filled' : ''}${px ? `-${px}` : ''}.${ext}`;

function variableHint({ accent, dim }: SvgSettings, hasAccent: boolean, hasDim: boolean) {
  const vars = [accent && hasAccent && '--azlan-icons-accent', dim !== 0.35 && hasDim && '--azlan-icons-dim-opacity'];
  const set = vars.filter(Boolean);
  return set.length ? `// Or set ${set.join(' and ')} once in your CSS for every icon.\n` : '';
}

function reactSnippet(name: string, settings: SvgSettings, hasAccent: boolean, hasDim: boolean) {
  const { size, strokeWidth, color, accent, dim } = settings;
  const props = [
    size !== 20 && `size={${size}}`,
    strokeWidth !== 1.5 && `strokeWidth={${strokeWidth}}`,
    color && `color="${color}"`,
    accent && hasAccent && `accentColor="${accent}"`,
    dim !== 0.35 && hasDim && `dimOpacity={${dim}}`,
  ]
    .filter(Boolean)
    .join(' ');
  const hint = variableHint(settings, hasAccent, hasDim);
  return `import { ${name} } from '@azlan-icons/react';\n\n${hint}<${name}${props ? ` ${props}` : ''} />`;
}

function vueSnippet(name: string, settings: SvgSettings, hasAccent: boolean, hasDim: boolean) {
  const { size, strokeWidth, color, accent, dim } = settings;
  const props = [
    size !== 20 && `:size="${size}"`,
    strokeWidth !== 1.5 && `:stroke-width="${strokeWidth}"`,
    color && `color="${color}"`,
    accent && hasAccent && `accent-color="${accent}"`,
    dim !== 0.35 && hasDim && `:dim-opacity="${dim}"`,
  ]
    .filter(Boolean)
    .join(' ');
  const hint = variableHint(settings, hasAccent, hasDim);
  return `<script setup>\nimport { ${name} } from '@azlan-icons/vue';\n${hint}</script>\n\n<template>\n  <${name}${props ? ` ${props}` : ''} />\n</template>`;
}

export function IconDetail({
  fullPage,
  canExpand,
  entry,
  open,
  onClose,
  onNavigate,
  variant,
  onVariantChange,
  outline,
  filled,
  componentName,
  sources,
  size,
  strokeWidth,
  color,
  accent,
  dim,
  style,
}: IconDetailProps) {
  const [{ format }, update] = useSettings();
  const [background, setBackground] = useState<Background>('dark');
  useEffect(() => {
    if (open)
      setBackground(fullPage && new URLSearchParams(window.location.search).get('bg') === 'light' ? 'light' : 'dark');
  }, [open, fullPage]);
  const dark = background === 'dark';
  const previewColor = color ?? (dark ? '#fff' : '#000');

  const shown: Variant = !outline ? 'filled' : filled ? variant : 'outline';
  const Icon = shown === 'filled' ? filled : outline;
  const name = shown === 'filled' ? `${componentName}Filled` : componentName;

  const settings: SvgSettings = { size, strokeWidth, color: previewColor, accent, dim };
  const source = entry ? (sources[`${entry.name}-${shown}`] ?? '') : '';
  const exportSvg = (forSettings: SvgSettings) => prettySvg(customizeSvg(source, forSettings));
  const svg = exportSvg(settings);
  // In the grid, Copy SVG always gives the icon at its drawn size, whatever the size slider says.
  const svgAtDrawnSize = exportSvg({ ...settings, size: 20 });
  const snippetSettings = { ...settings, color, strokeWidth: shown === 'filled' ? 1.5 : strokeWidth };
  const hasDim = usesDim(source);
  const hasAccent = usesAccent(source);
  const tabs: CodeTab<Format>[] = [
    { value: 'react', label: 'React', code: reactSnippet(name, snippetSettings, hasAccent, hasDim) },
    { value: 'vue', label: 'Vue', code: vueSnippet(name, snippetSettings, hasAccent, hasDim) },
  ];

  const mobile = useMobile();
  const Surface = mobile ? Drawer : Dialog;
  const record = () => {
    if (entry && (fullPage || canExpand)) rememberIcon(entry.name);
  };
  const used = (action: () => unknown) => async () => {
    await action();
    record();
  };
  const params = new URLSearchParams();
  if (shown === 'filled') params.set('style', 'filled');
  if (size !== DEFAULTS.size) params.set('size', String(size));
  if (strokeWidth !== DEFAULTS.strokeWidth) params.set('stroke', String(strokeWidth));
  if (color) params.set('color', color.slice(1));
  if (accent && hasAccent) params.set('accent', accent.slice(1));
  if (hasDim && dim !== DEFAULTS.dim) params.set('dim', String(dim));
  if (!dark) params.set('bg', 'light');
  const path = entry ? iconUrl(entry.name, 'outline') : '';
  const href = params.size ? `${path}?${params}` : path;

  // Let the page read shared settings before syncing changes to the address bar.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  useEffect(() => {
    if (!ready || !open || (!fullPage && !canExpand) || location.pathname !== path) return;
    const url = new URL(location.href);
    const next = new URL(href, url);
    for (const key of ['style', 'size', 'stroke', 'color', 'accent', 'dim', 'bg']) {
      const value = next.searchParams.get(key);
      if (value === null) url.searchParams.delete(key);
      else url.searchParams.set(key, value);
    }
    if (url.href !== location.href) window.history.replaceState(window.history.state, '', url);
  }, [ready, open, fullPage, canExpand, path, href]);
  const header = entry && (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <Surface.Title
          aria-live="polite"
          className="wrap-anywhere font-semibold text-xl tracking-[-0.035em] sm:text-[23px] sm:leading-7"
        >
          {entry.name}
        </Surface.Title>
        <Surface.Description className="mt-1 text-muted text-[13px] capitalize">
          {entry.categories?.join(' · ') ?? entry.category}
        </Surface.Description>
      </div>
      <div className="-mr-1 sm:-translate-y-3 sm:translate-x-2 flex shrink-0">
        {canExpand && (
          <Link
            href={href}
            prefetch={false}
            onNavigate={() => {
              // The modal already displays the destination URL. Give Back a distinct grid entry.
              window.history.replaceState(window.history.state, '', '/icons');
            }}
            aria-label="Open full page"
            title="Open full page"
            className="flex size-9 items-center justify-center rounded-full text-muted hover:bg-ink/5 hover:text-ink"
          >
            <MaximizeIcon size={16} aria-hidden />
          </Link>
        )}
        <Surface.Close
          aria-label="Close"
          className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted hover:bg-ink/5 hover:text-ink"
        >
          <XIcon size={16} aria-hidden />
        </Surface.Close>
      </div>
    </div>
  );

  const preview = Icon && (
    <div
      data-background={background}
      className={`detail-preview relative flex flex-col items-center justify-center rounded-[14px] ${fullPage ? 'min-h-[clamp(228px,32svh,300px)] md:min-h-[320px]!' : 'sm:my-2 sm:ml-2'}`}
    >
      <div
        className={
          fullPage
            ? 'relative aspect-square -translate-y-3 w-[min(44%,21svh)] md:w-[min(54%,196px)]'
            : 'relative aspect-square w-[min(54%,23dvh)] sm:w-[68%]'
        }
      >
        <Icon size="100%" strokeWidth={strokeWidth} color={previewColor} className="absolute inset-0" />
      </div>
      {fullPage ? (
        <div className="absolute bottom-3 left-4 flex h-10 items-center gap-3 sm:bottom-4 sm:left-5">
          <Icon size={size} color={previewColor} strokeWidth={strokeWidth} aria-hidden />
          <span className="font-mono text-xs opacity-60">
            {size} × {size} px
          </span>
        </div>
      ) : (
        <span className="absolute bottom-4 left-4 font-mono text-[11px] opacity-55">20 × 20 px</span>
      )}
      <button
        type="button"
        onClick={() => setBackground(dark ? 'light' : 'dark')}
        aria-label="Dark preview background"
        aria-pressed={dark}
        title={`Preview on ${dark ? 'light' : 'dark'} background`}
        className={`absolute flex size-9 items-center justify-center rounded-full hover:bg-current/5 ${fullPage ? 'right-3 bottom-3.5 bg-current/5 hover:bg-current/10 sm:right-4 sm:bottom-[18px]' : 'right-2 bottom-2'}`}
      >
        {dark ? <MoonIcon size={17} aria-hidden /> : <SunIcon size={17} aria-hidden />}
      </button>
    </div>
  );

  const styleTabs = outline && filled && (
    <Tabs
      aria-label="Icon style"
      value={shown}
      onValueChange={onVariantChange}
      items={VARIANTS}
      className={fullPage ? 'panel-tabs icon-style-tabs' : 'panel-tabs'}
    />
  );
  const codeTabs = (
    <CodeTabs
      onCopy={record}
      aria-label="Code format"
      tabs={tabs}
      value={format}
      onValueChange={(next) => update({ format: next })}
    />
  );
  const controls = (
    <div className="flex min-w-0 flex-col gap-4">
      {styleTabs}
      {codeTabs}
    </div>
  );

  const actions = entry && Icon && (
    <div className="grid grid-cols-2 gap-2.5">
      <ActionMenu
        label="Copy"
        primary={{
          label: 'Copy SVG',
          onSelect: used(() => copyText(withUniqueMaskId(fullPage ? svg : svgAtDrawnSize))),
        }}
        doneLabel="Copied"
        items={[
          { label: 'Copy JSX', onSelect: used(() => copyText(toJsx(withUniqueMaskId(svg)))) },
          {
            label: 'Copy PNG',
            items: [size, ...LARGE_PNG].map((px) => ({
              label: `${px}px`,
              onSelect: used(() => copyPng(svg, px)),
            })),
          },
        ]}
      />
      <ActionMenu
        label="Download"
        items={[
          {
            label: 'Download SVG',
            onSelect: used(() => downloadSvg(withUniqueMaskId(svg), file(entry.name, shown, 'svg'))),
          },
          {
            label: 'Download PNG',
            items: [size, ...LARGE_PNG].map((px) => ({
              label: `${px}px`,
              onSelect: used(() => downloadPng(svg, file(entry.name, shown, 'png', px === size ? undefined : px), px)),
            })),
          },
        ]}
      />
    </div>
  );
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const target = event.target;
    if (!(target instanceof Element) || !event.currentTarget.contains(target)) return;
    if (target.closest('[role="tablist"], [role="menu"], input, textarea, select, [contenteditable]')) return;
    event.preventDefault();
    onNavigate?.(event.key === 'ArrowLeft' ? -1 : 1);
  }

  const handleOpen = (next: boolean) => {
    if (!next) onClose?.();
  };

  if (fullPage && entry)
    return (
      <>
        <div className="mt-2 mb-5 flex items-center justify-between gap-4 sm:mb-7">
          <h1 className="min-w-0 wrap-anywhere text-[30px] leading-tight font-semibold tracking-[-0.04em] sm:text-[36px]">
            {entry.name}
            <span className="sr-only"> icon</span>
          </h1>

          <div className="h-12 shrink-0 sm:h-9">
            <CustomizePanel
              onReset={() =>
                update({
                  size: DEFAULTS.size,
                  color: DEFAULTS.color,
                  ...(shown === 'outline' && { strokeWidth: DEFAULTS.strokeWidth }),
                  ...(hasDim && { dim: DEFAULTS.dim }),
                  ...(hasAccent && { accent: DEFAULTS.accent }),
                })
              }
            >
              <AppearanceControls icon={{ filled: shown === 'filled', dim: hasDim, accent: hasAccent }} />
            </CustomizePanel>
          </div>
        </div>
        <div style={style} className="grid gap-5 md:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] md:gap-8 lg:gap-9">
          {preview}
          <div className="flex min-w-0 flex-col gap-5">
            {styleTabs}
            {codeTabs}
            {actions}
          </div>
        </div>
      </>
    );

  if (mobile)
    return (
      <Drawer.Root open={open} onOpenChange={handleOpen} swipeDirection="down">
        <Drawer.Portal>
          <Drawer.Backdrop className="panel-backdrop drawer-backdrop fixed inset-0 z-40" />
          <Drawer.Viewport className="fixed inset-0 z-50 flex items-end">
            <Drawer.Popup
              onKeyDown={handleKeyDown}
              style={style}
              className="panel-drawer flex w-full flex-col bg-(--panel) text-ink outline-none"
            >
              <div aria-hidden className="mx-auto mt-3 h-1 w-10 shrink-0 rounded-full bg-ink/15" />
              <div className="px-5 py-4">{header}</div>
              <Drawer.Content className="flex min-h-0 flex-col gap-4 overflow-y-auto overscroll-contain px-5 pb-4">
                {preview}
                {controls}
              </Drawer.Content>
              <div className="border-line border-t px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{actions}</div>
            </Drawer.Popup>
          </Drawer.Viewport>
        </Drawer.Portal>
      </Drawer.Root>
    );

  return (
    <Dialog.Root open={open} onOpenChange={handleOpen}>
      <Dialog.Portal>
        <Dialog.Backdrop className="panel-backdrop fixed inset-0 z-40" />
        <Dialog.Popup
          onKeyDown={handleKeyDown}
          style={style}
          className="fixed top-1/2 left-1/2 z-50 grid min-h-[min(408px,calc(100dvh-2rem))] max-h-[calc(100dvh-2rem)] w-[min(50rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] gap-6 overflow-y-auto rounded-[22px] bg-(--panel) text-ink outline-none detail-motion"
        >
          {preview}
          <div className="flex min-w-0 flex-col gap-6 py-6 pr-6">
            {header}
            {controls}
            <div className="mt-auto">{actions}</div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function IconPageDetail({
  children,
  entry,
  sources,
  componentName,
}: Pick<IconDetailProps, 'sources' | 'componentName'> & { entry: IconEntry; children: ReactNode }) {
  const [saved] = useSettings();
  const [custom, setCustom] = useState<ReturnType<typeof readSharedSettings>>(null);
  const { size, strokeWidth, color, accent, dim } = custom ?? saved;
  const [variant, setVariant] = useState<Variant>('outline');
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setVariant(params.get('style') === 'filled' ? 'filled' : 'outline');
    setCustom(readSharedSettings(params));
  }, []);
  const [outline, filled] = useMemo(
    () =>
      ['outline', 'filled'].map((style) => {
        const source = sources[`${entry.name}-${style}`];
        return source ? svgIcon(source) : undefined;
      }),
    [entry.name, sources],
  );
  return (
    <SharedSettings.Provider
      value={custom ? [{ ...saved, ...custom }, (patch) => setCustom((prev) => prev && { ...prev, ...patch })] : null}
    >
      <IconDetail
        fullPage
        open
        entry={entry}
        sources={sources}
        componentName={componentName}
        outline={outline}
        filled={filled}
        variant={variant}
        onVariantChange={setVariant}
        size={size}
        strokeWidth={strokeWidth}
        color={color}
        accent={accent}
        dim={dim}
        style={{ '--azlan-icons-accent': accent ?? undefined, '--azlan-icons-dim-opacity': dim } as CSSProperties}
      />
      {children}
    </SharedSettings.Provider>
  );
}
