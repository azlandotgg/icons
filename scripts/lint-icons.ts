// Format checks for icons/. Catches format mistakes, not design mistakes.
import { checkStructure, readIconsMeta, readSourceIcons, type SourceIcon } from './lib/icons.ts';

const ROOT_ATTRS = [
  'xmlns="http://www.w3.org/2000/svg"',
  'viewBox="0 0 20 20"',
  'width="20"',
  'height="20"',
  'stroke="currentColor"',
  'stroke-width="1.5"',
  'stroke-linecap="round"',
  'stroke-linejoin="round"',
];
const STYLES = new Set([
  'stroke: var(--azlan-icons-accent, currentColor)',
  'fill: var(--azlan-icons-accent, currentColor)',
  'opacity: var(--azlan-icons-dim-opacity, 0.35)',
]);
const SLASH = 'M2.75 2.75l14.5 14.5';
const ELEMENTS = new Set(['svg', 'path', 'circle', 'rect', 'line', 'g', 'mask']);
const FORBIDDEN = ['transform', 'class=', '<defs', '<use', 'clip-path', 'filter=', '<!--', 'Gradient'];

function lintSvg({ name, variant, source: s }: SourceIcon): string[] {
  const root = /<svg[^>]*>/.exec(s)?.[0];
  if (!root) return ['no <svg> root'];

  const err = ROOT_ATTRS.filter((a) => !root.includes(a)).map((a) => `root missing ${a}`);
  if (!root.includes('fill="currentColor"') && !root.includes('fill="none"')) {
    err.push('root fill must be none or currentColor');
  }
  for (const [, style] of s.matchAll(/style="([^"]*)"/g)) {
    if (!STYLES.has(style ?? '')) err.push(`style not allowed: ${style}`);
  }
  err.push(...FORBIDDEN.filter((bad) => s.includes(bad)).map((bad) => `not allowed: ${bad}`));
  for (const [, o] of s.matchAll(/(?<![-\w])opacity="([^"]*)"/g)) {
    if (o !== '0.35') err.push(`opacity ${o}`);
  }
  for (const [el] of s.matchAll(/<[^>]*(?:opacity="0\.35"|--azlan-icons-dim-opacity)[^>]*>/g)) {
    if (!el.includes('opacity="0.35"') || !el.includes('--azlan-icons-dim-opacity')) {
      err.push('dimmed part needs opacity="0.35" and the --azlan-icons-dim-opacity style');
    }
  }

  const body = s.replace(/<mask[\s\S]*?<\/mask>/g, '');
  for (const [, c] of body.matchAll(/(?:fill|stroke)="([^"]*)"/g)) {
    if (c !== 'none' && c !== 'currentColor') err.push(`color ${c} outside mask`);
  }
  for (const [, w] of body.matchAll(/stroke-width="([^"]*)"/g)) {
    if (w !== '1.5') err.push(`stroke-width ${w}`);
  }

  if ((s.match(/<mask /g) ?? []).length > 1) err.push('more than one mask');
  const maskId = `${name}${variant === 'filled' ? '-filled' : ''}-cut`;
  for (const [, id] of s.matchAll(/<mask id="([^"]*)"/g)) {
    if (id !== maskId) err.push(`mask id ${id} (expected ${maskId})`);
  }
  // One slash for the whole set. A meter with short separate parts (signal) shows an x instead, so it has none.
  if (/(^|-)off(-|$)/.test(name) && !name.startsWith('signal')) {
    const drawn = body.match(/<(?:path|circle|rect|line)\b[^>]*>/g) ?? [];
    const slashes = drawn.filter((el) => el.includes(SLASH));
    if (
      slashes.length !== 1 ||
      drawn.at(-1) !== `<path d="${SLASH}"/>` ||
      !s.includes(`<path d="${SLASH}" stroke="#000" stroke-width="3.5"/>`)
    ) {
      err.push(`slash must be ${SLASH}, drawn once and last, and cut on both sides with a 3.5 mask stroke`);
    }
  }
  for (const [, tag] of s.matchAll(/<(\w+)/g)) {
    if (tag && !ELEMENTS.has(tag)) err.push(`element <${tag}> not allowed`);
  }
  return [...new Set(err)];
}

const { icons, problems } = await readSourceIcons();
problems.push(
  ...icons.flatMap((icon) => lintSvg(icon).map((e) => `${icon.file}: ${e}`)),
  ...checkStructure(icons, await readIconsMeta()),
);

if (problems.length > 0) {
  console.error(`lint-icons: ${problems.length} problem(s)\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log(`lint-icons: ${icons.length} SVGs OK`);
