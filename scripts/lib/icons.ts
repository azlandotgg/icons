import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT_DIR = fileURLToPath(new URL('../..', import.meta.url));
export const ICONS_DIR = join(ROOT_DIR, 'icons');

export const CATEGORIES = [
  'arrows',
  'actions',
  'communication',
  'media',
  'files',
  'people',
  'devices',
  'objects',
  'layout',
  'status',
  'commerce',
  'weather',
  'text',
  'development',
  'charts',
] as const;

export type Category = (typeof CATEGORIES)[number];
export type Variant = 'outline' | 'filled';

export interface SourceIcon {
  name: string;
  variant: Variant;
  category: string;
  /** Path relative to icons/, e.g. `communication/bell.svg` or `communication/bell-filled.svg`. */
  file: string;
  source: string;
}

export interface IconMeta {
  name: string;
  /** Primary category determines the SVG directory. */
  category: Category;
  /** Discovery categories in primary-first order. Older entries use category alone. */
  categories?: Category[];
  keywords: string[];
  /** ISO 8601 timestamp of when the icon was first added. */
  createdAt: string;
  /** ISO 8601 timestamp of the last change to the icon's drawing. Bump it when you edit an icon. */
  updatedAt: string;
}

// `{name}.svg` is the outline drawing, `{name}-filled.svg` the filled one. A name never ends in `-filled`.
const FILE_RE = /^([a-z0-9]+(?:-[a-z0-9]+)*?)(-filled)?\.svg$/;

export const svgFileName = (name: string, variant: Variant): string =>
  variant === 'filled' ? `${name}-filled.svg` : `${name}.svg`;

export async function readSourceIcons(): Promise<{ icons: SourceIcon[]; problems: string[] }> {
  const icons: SourceIcon[] = [];
  const problems: string[] = [];

  for (const entry of await readdir(ICONS_DIR, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.endsWith('.svg')) {
      problems.push(`${entry.name}: must be inside a category folder`);
    }
    if (!entry.isDirectory()) continue;

    const category = entry.name;
    if (!(CATEGORIES as readonly string[]).includes(category)) {
      problems.push(`${category}/: unknown category (expected one of ${CATEGORIES.join(', ')})`);
    }
    for (const fileName of await readdir(join(ICONS_DIR, category))) {
      const file = `${category}/${fileName}`;
      const [, name, filled] = FILE_RE.exec(fileName) ?? [];
      if (!name) {
        problems.push(`${file}: file name must be {name}.svg or {name}-filled.svg`);
        continue;
      }
      const source = await readFile(join(ICONS_DIR, file), 'utf8');
      icons.push({ name, variant: filled ? 'filled' : 'outline', category, file, source });
    }
  }

  icons.sort((a, b) => a.name.localeCompare(b.name) || a.variant.localeCompare(b.variant));
  return { icons, problems };
}

export async function readIconsMeta(): Promise<IconMeta[]> {
  return JSON.parse(await readFile(join(ICONS_DIR, 'icons.json'), 'utf8')) as IconMeta[];
}

/** Checks that files and icons.json agree. Shared by the generator and the linter. */
export function checkStructure(icons: SourceIcon[], meta: IconMeta[]): string[] {
  const problems: string[] = [];
  const metaByName = new Map<string, IconMeta>();

  for (const m of meta) {
    if (metaByName.has(m.name)) problems.push(`icons.json: duplicate entry "${m.name}"`);
    metaByName.set(m.name, m);
    if (!(CATEGORIES as readonly string[]).includes(m.category)) {
      problems.push(`icons.json: "${m.name}" has unknown category "${m.category}"`);
    }
    if (
      m.categories !== undefined &&
      (!Array.isArray(m.categories) ||
        m.categories[0] !== m.category ||
        new Set(m.categories).size !== m.categories.length ||
        m.categories.some((category) => !CATEGORIES.includes(category)))
    ) {
      problems.push(`icons.json: "${m.name}" needs unique known categories with the primary first`);
    }
    if (!Array.isArray(m.keywords) || m.keywords.length === 0) problems.push(`icons.json: "${m.name}" has no keywords`);
    if (!icons.some((i) => i.name === m.name)) problems.push(`icons.json: "${m.name}" has no SVG files`);
    for (const field of ['createdAt', 'updatedAt'] as const) {
      if (Number.isNaN(Date.parse(m[field]))) problems.push(`icons.json: "${m.name}" has an invalid ${field}`);
      else if (!m[field].endsWith('Z')) problems.push(`icons.json: "${m.name}" ${field} must be UTC, ending in Z`);
    }
    if (Date.parse(m.updatedAt) < Date.parse(m.createdAt)) {
      problems.push(`icons.json: "${m.name}" was updated before it was created`);
    }
  }

  const seen = new Map<string, string>();
  for (const icon of icons) {
    const key = `${icon.name}-${icon.variant}`;
    if (seen.has(key)) problems.push(`${icon.file}: duplicate of ${seen.get(key)}`);
    seen.set(key, icon.file);

    if (icon.variant === 'filled' && !icons.some((i) => i.name === icon.name && i.variant === 'outline')) {
      problems.push(`${icon.file}: has no ${icon.name}.svg`);
    }

    const m = metaByName.get(icon.name);
    if (!m) problems.push(`${icon.file}: no entry in icons.json`);
    else if (m.category !== icon.category) {
      problems.push(`${icon.file}: is in ${icon.category}/ but icons.json says "${m.category}"`);
    }
  }

  return [...new Set(problems)];
}

export function toPascalCase(name: string): string {
  return name.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase());
}

export function toCamelCase(name: string): string {
  return name.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());
}
