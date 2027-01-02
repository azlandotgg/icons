import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createRef, Fragment, createElement as h, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  ArrowRightIcon,
  AzlanIconProvider,
  BatteryFullIcon,
  BatteryHalfIcon,
  BatteryIcon,
  BatteryLowIcon,
  FolderPlusIcon,
  FolderSettingsIcon,
  PlusCircleIconFilled,
  ShieldOffIcon,
} from '../dist/index.js';

const html = (...elements: ReactElement[]): string => renderToStaticMarkup(h(Fragment, null, ...elements));

test('renders library defaults and hides decorative icons', () => {
  const out = html(h(ArrowRightIcon, {}));
  assert.match(
    out,
    /^<svg [^>]*width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"/,
  );
  assert.match(out, /aria-hidden="true"/);
  assert.doesNotMatch(out, /role=/);
});

test('size and className are attributes only, so CSS sizes win', () => {
  const out = html(h(ArrowRightIcon, { size: 24, className: 'size-6' }));
  assert.match(out, /width="24" height="24"/);
  assert.match(out, /class="size-6"/);
  assert.doesNotMatch(out, /style=/);
});

test('title makes the icon an accessible image', () => {
  const out = html(h(ArrowRightIcon, { title: 'Notifications' }));
  assert.match(out, /role="img"/);
  assert.match(out, /<title>Notifications<\/title>/);
  assert.doesNotMatch(out, /aria-hidden/);
});

test('color sets the CSS color so every currentColor part follows', () => {
  assert.match(html(h(ArrowRightIcon, { color: 'red' })), /style="color:red"/);
});

test('each masked instance gets its own mask id', () => {
  const out = html(h(ShieldOffIcon, {}), h(ShieldOffIcon, {}));
  const ids = [...out.matchAll(/<mask id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(ids.length, 2);
  assert.notEqual(ids[0], ids[1]);
  for (const id of ids) assert.ok(out.includes(`mask="url(#${id})"`));
});

test('mask gap stroke is strokeWidth + 2', () => {
  assert.match(html(h(ShieldOffIcon, {})), /stroke="#000" stroke-width="3.5"/);
  assert.match(html(h(ShieldOffIcon, { strokeWidth: 2 })), /stroke="#000" stroke-width="4"/);
});

test('filled icons keep the drawn stroke whatever the stroke props say', () => {
  for (const props of [{ strokeWidth: 2 }, { size: 40, absoluteStrokeWidth: true }]) {
    const out = html(h(PlusCircleIconFilled, props));
    assert.match(out, /^<svg [^>]*stroke-width="1.5"/);
    assert.doesNotMatch(out, /<mask/);
  }
});

test('a provider stroke leaves filled icons at the drawn stroke', () => {
  const out = html(h(AzlanIconProvider, { strokeWidth: 2 }, h(PlusCircleIconFilled, {})));
  assert.match(out, /^<svg [^>]*stroke-width="1.5"/);
  assert.doesNotMatch(out, /<mask/);
});

test('absoluteStrokeWidth keeps the stroke in screen pixels', () => {
  const out = html(h(ArrowRightIcon, { size: 40, absoluteStrokeWidth: true }));
  assert.match(out, /^<svg [^>]*stroke-width="0.75"/); // 1.5px at 2x scale
});

test('the accent variable survives, with currentColor as the fallback', () => {
  assert.match(html(h(FolderPlusIcon, {})), /style="fill:var\(--azlan-icons-accent, currentColor\)"/);
});

test('modifiers paint one fill outside the masked base', () => {
  const out = html(h(FolderPlusIcon, {}));
  assert.match(out, /<\/g>\s*<path [^>]*fill-rule="evenodd"[^>]*stroke="none"[^>]*--azlan-icons-accent/);
  assert.equal(out.match(/var\(--azlan-icons-accent/g)?.length, 1);
});

test('disc and gear modifiers keep one fixed accent across weights', () => {
  for (const Icon of [FolderPlusIcon, FolderSettingsIcon]) {
    const paths = new Set<string>();
    for (const strokeWidth of [1.5, 2]) {
      const out = html(h(Icon, { strokeWidth }));
      assert.doesNotMatch(out, / (?:data-)?expand=|NaN/);
      const accents = out.match(/<path [^>]*--azlan-icons-accent[^>]*>/g) ?? [];
      assert.equal(accents.length, 1);
      const [accent = ''] = accents;
      assert.match(accent, /stroke="none"/);
      const d = accent.match(/ d="([^"]+)"/)?.[1];
      assert.ok(d);
      paths.add(d);
    }
    assert.equal(paths.size, 1);
  }
});

test('only non-full battery terminals follow dim opacity', () => {
  for (const Icon of [BatteryIcon, BatteryLowIcon, BatteryHalfIcon, BatteryFullIcon]) {
    const svg = html(h(Icon, {}));
    const terminal = svg.match(/<rect[^>]*>/)?.[0];
    assert.ok(terminal);
    assert.match(terminal, /fill="currentColor"/);
    if (Icon === BatteryFullIcon) {
      assert.doesNotMatch(terminal, /opacity/);
    } else {
      assert.match(terminal, /opacity="0.35"/);
      assert.ok(terminal.includes('var(--azlan-icons-dim-opacity, 0.35)'));
    }
  }
});

test('dim variable survives, with a fixed opacity fallback', () => {
  const battery = html(h(BatteryLowIcon, {}));
  assert.match(battery, /opacity="0.35" style="opacity:var\(--azlan-icons-dim-opacity, 0.35\)"/);
});

test('accentColor and dimOpacity props set the variables, before any passed style', () => {
  const out = html(h(ArrowRightIcon, { accentColor: 'red', dimOpacity: 0.2, style: { margin: 1 } }));
  assert.match(out, /<svg [^>]*style="--azlan-icons-accent:red;--azlan-icons-dim-opacity:0.2;margin:1px"/);
  assert.doesNotMatch(html(h(ArrowRightIcon, {})), /<svg [^>]*style=/);
});

test('a provider can set accentColor and dimOpacity for every icon', () => {
  const out = html(h(AzlanIconProvider, { accentColor: 'teal', dimOpacity: 0.5 }, h(ArrowRightIcon, {})));
  assert.match(out, /--azlan-icons-accent:teal;--azlan-icons-dim-opacity:0.5/);
});

test('passes any other SVG prop and ref through to <svg>', () => {
  const ref = createRef<SVGSVGElement>();
  const out = html(
    h(ArrowRightIcon, { ref, id: 'bell', 'aria-label': 'Bell', onClick: () => {}, opacity: 0.5, tabIndex: 0 }),
  );
  assert.match(out, /id="bell"/);
  assert.match(out, /aria-label="Bell" role="img"|role="img"[^>]*aria-label="Bell"/);
  assert.match(out, /opacity="0.5"/);
  assert.match(out, /tabindex="0"/);
});

test('provider sets defaults for every icon below it', () => {
  const out = html(
    h(AzlanIconProvider, { size: 32, strokeWidth: 2, color: 'teal' }, h(ArrowRightIcon, {}), h(ArrowRightIcon, {})),
  );
  assert.equal(out.match(/width="32" height="32"/g)?.length, 2);
  assert.equal(out.match(/stroke-width="2"/g)?.length, 2);
  assert.equal(out.match(/style="color:teal"/g)?.length, 2);
});

test('an icon prop beats the provider, and unset values keep the library default', () => {
  const out = html(h(AzlanIconProvider, { size: 32 }, h(ArrowRightIcon, { size: 16 }), h(ArrowRightIcon, {})));
  assert.match(out, /width="16" height="16"/);
  assert.match(out, /width="32" height="32"/);
  assert.equal(out.match(/stroke-width="1.5"/g)?.length, 2);
});

test('providers nest: the inner one overrides only what it sets', () => {
  const out = html(
    h(AzlanIconProvider, { size: 32, strokeWidth: 2 }, h(AzlanIconProvider, { size: 24 }, h(ArrowRightIcon, {}))),
  );
  assert.match(out, /width="24" height="24"[^>]*stroke-width="2"/);
});

test('provider absoluteStrokeWidth applies to the mask gap too', () => {
  const out = html(h(AzlanIconProvider, { size: 40, absoluteStrokeWidth: true }, h(ShieldOffIcon, {})));
  assert.match(out, /^<svg [^>]*stroke-width="0.75"/);
  assert.match(out, /stroke="#000" stroke-width="1.75"/);
});

test('without a provider nothing changes', () => {
  assert.match(html(h(ArrowRightIcon, {})), /width="20" height="20"[^>]*stroke-width="1.5"/);
});
