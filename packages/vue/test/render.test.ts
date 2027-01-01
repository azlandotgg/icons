import assert from 'node:assert/strict';
import { test } from 'node:test';

import { type Component, createSSRApp, h, type Plugin, type VNode } from 'vue';
import { renderToString } from 'vue/server-renderer';
import {
  ArrowRightIcon,
  AzlanIconProvider,
  BatteryFullIcon,
  BatteryHalfIcon,
  BatteryIcon,
  BatteryLowIcon,
  createAzlanIcons,
  FolderPlusIcon,
  FolderSettingsIcon,
  PlusCircleIconFilled,
  ShieldOffIcon,
} from '../dist/index.js';

type Child = [Component, Record<string, unknown>?];

const html = (...children: Child[]): Promise<string> =>
  renderToString(createSSRApp({ render: () => children.map(([icon, props]) => h(icon, props)) }));

test('renders library defaults and hides decorative icons', async () => {
  const out = await html([ArrowRightIcon]);
  assert.match(
    out,
    /<svg [^>]*width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"/,
  );
  assert.match(out, /aria-hidden="true"/);
  assert.doesNotMatch(out, /role=|style=|<!---->/);
});

test('size and class are attributes only, so CSS sizes win', async () => {
  const out = await html([ArrowRightIcon, { size: 24, class: 'size-6' }]);
  assert.match(out, /width="24" height="24"/);
  assert.match(out, /class="size-6"/);
  assert.doesNotMatch(out, /style=/);
});

test('title makes the icon an accessible image', async () => {
  const out = await html([ArrowRightIcon, { title: 'Notifications' }]);
  assert.match(out, /role="img"/);
  assert.match(out, /<title>Notifications<\/title>/);
  assert.doesNotMatch(out, /aria-hidden/);
});

test('color sets the CSS color, and a passed style merges with it', async () => {
  assert.match(await html([ArrowRightIcon, { color: 'red' }]), /style="color:red;?"/);
  assert.match(
    await html([ArrowRightIcon, { color: 'red', style: { opacity: 0.5 } }]),
    /style="color:red;opacity:0.5;?"/,
  );
});

test('each masked instance gets its own mask id', async () => {
  const out = await html([ShieldOffIcon], [ShieldOffIcon]);
  const ids = [...out.matchAll(/<mask id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(ids.length, 2);
  assert.notEqual(ids[0], ids[1]);
  for (const id of ids) assert.ok(out.includes(`mask="url(#${id})"`));
});

test('mask gap stroke is strokeWidth + 2', async () => {
  assert.match(await html([ShieldOffIcon]), /stroke="#000" stroke-width="3.5"/);
  assert.match(await html([ShieldOffIcon, { strokeWidth: 2 }]), /stroke="#000" stroke-width="4"/);
});

test('filled icons keep the drawn stroke whatever the stroke props say', async () => {
  for (const props of [{ strokeWidth: 2 }, { size: 40, absoluteStrokeWidth: true }]) {
    const out = await html([PlusCircleIconFilled, props]);
    assert.match(out, /<svg [^>]*stroke-width="1.5"/);
    assert.doesNotMatch(out, /<mask/);
  }
});

test('absoluteStrokeWidth keeps the stroke in screen pixels', async () => {
  const out = await html([ArrowRightIcon, { size: 40, absoluteStrokeWidth: true }]);
  assert.match(out, /<svg [^>]*stroke-width="0.75"/); // 1.5px at 2x scale
});

test('the accent variable survives, with currentColor as the fallback', async () => {
  assert.match(await html([FolderPlusIcon]), /style="fill: ?var\(--azlan-icons-accent, currentColor\);?"/);
});

test('modifiers paint one fill outside the masked base', async () => {
  const out = await html([FolderPlusIcon]);
  assert.match(out, /<\/g>\s*<path [^>]*fill-rule="evenodd"[^>]*stroke="none"[^>]*--azlan-icons-accent/);
  assert.equal(out.match(/var\(--azlan-icons-accent/g)?.length, 1);
});

test('disc and gear modifiers keep one fixed accent across weights', async () => {
  for (const Icon of [FolderPlusIcon, FolderSettingsIcon]) {
    const paths = new Set<string>();
    for (const strokeWidth of [1.5, 2]) {
      const out = await html([Icon, { strokeWidth }]);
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

test('only non-full battery terminals follow dim opacity', async () => {
  for (const Icon of [BatteryIcon, BatteryLowIcon, BatteryHalfIcon, BatteryFullIcon]) {
    const svg = await html([Icon]);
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

test('dim variable survives, with a fixed opacity fallback', async () => {
  const battery = await html([BatteryLowIcon]);
  assert.match(battery, /opacity="0.35" style="opacity: ?var\(--azlan-icons-dim-opacity, 0.35\);?"/);
});

test('accentColor and dimOpacity props set the variables', async () => {
  const out = await html([ArrowRightIcon, { accentColor: 'red', dimOpacity: 0.2 }]);
  assert.match(out, /<svg [^>]*style="--azlan-icons-accent: ?red;--azlan-icons-dim-opacity: ?0.2;?"/);
  assert.doesNotMatch(await html([ArrowRightIcon]), /<svg [^>]*style=/);
});

test('the plugin can set accentColor and dimOpacity for every icon', async () => {
  const plugin = createAzlanIcons({ accentColor: 'teal', dimOpacity: 0.5 });
  const app = createSSRApp({ render: () => h(ArrowRightIcon) });
  app.use(plugin);
  assert.match(await renderToString(app), /--azlan-icons-accent: ?teal;--azlan-icons-dim-opacity: ?0.5/);
});

test('passes any other attribute through to <svg>', async () => {
  const out = await html([ArrowRightIcon, { id: 'bell', 'aria-label': 'Bell', opacity: 0.5, tabindex: 0 }]);
  assert.match(out, /id="bell"/);
  assert.match(out, /role="img"/);
  assert.match(out, /aria-label="Bell"/);
  assert.match(out, /opacity="0.5"/);
  assert.match(out, /tabindex="0"/);
});

const tree = (root: () => VNode | VNode[], plugin?: Plugin): Promise<string> => {
  const app = createSSRApp({ render: root });
  if (plugin) app.use(plugin);
  return renderToString(app);
};

test('provider sets defaults for every icon in its slot', async () => {
  const out = await tree(() =>
    h(AzlanIconProvider, { size: 32, strokeWidth: 2, color: 'teal' }, () => [h(ArrowRightIcon), h(ArrowRightIcon)]),
  );
  assert.equal(out.match(/width="32" height="32"/g)?.length, 2);
  assert.equal(out.match(/stroke-width="2"/g)?.length, 2);
  assert.equal(out.match(/style="color:teal;?"/g)?.length, 2);
});

test('an icon prop beats the provider, and unset values keep the library default', async () => {
  const out = await tree(() =>
    h(AzlanIconProvider, { size: 32 }, () => [h(ArrowRightIcon, { size: 16 }), h(ArrowRightIcon)]),
  );
  assert.match(out, /width="16" height="16"/);
  assert.match(out, /width="32" height="32"/);
  assert.equal(out.match(/stroke-width="1.5"/g)?.length, 2);
});

test('providers nest: the inner one overrides only what it sets', async () => {
  const out = await tree(() =>
    h(AzlanIconProvider, { size: 32, strokeWidth: 2 }, () =>
      h(AzlanIconProvider, { size: 24 }, () => h(ArrowRightIcon)),
    ),
  );
  assert.match(out, /width="24" height="24"[^>]*stroke-width="2"/);
});

test('provider absoluteStrokeWidth applies to the mask gap too', async () => {
  const out = await tree(() => h(AzlanIconProvider, { size: 40, absoluteStrokeWidth: true }, () => h(ShieldOffIcon)));
  assert.match(out, /<svg [^>]*stroke-width="0.75"/);
  assert.match(out, /stroke="#000" stroke-width="1.75"/);
});

test('a provider stroke leaves filled icons at the drawn stroke', async () => {
  const out = await tree(() => h(AzlanIconProvider, { strokeWidth: 2 }, () => h(PlusCircleIconFilled)));
  assert.match(out, /<svg [^>]*stroke-width="1.5"/);
  assert.doesNotMatch(out, /<mask/);
});

test('createAzlanIcons sets app-wide defaults, and a provider can still override them', async () => {
  const plugin = createAzlanIcons({ size: 28, strokeWidth: 1.75 });
  const out = await tree(
    () => [
      h(ArrowRightIcon, { id: 'app' }),
      h(AzlanIconProvider, { size: 18 }, () => h(ArrowRightIcon, { id: 'inner' })),
    ],
    plugin,
  );
  assert.match(out, /width="28" height="28"[^>]*stroke-width="1.75"/);
  assert.match(out, /width="18" height="18"[^>]*stroke-width="1.75"/);
});

test('without a provider nothing changes', async () => {
  assert.match(await html([ArrowRightIcon]), /width="20" height="20"[^>]*stroke-width="1.5"/);
});
