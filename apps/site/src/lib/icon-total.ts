import { existsSync } from 'node:fs';
import { join } from 'node:path';
import meta from '@icons/icons.json';

// Count the exact catalog used by the gallery, including both styles when present.
const ICONS_DIR = join(process.cwd(), '../../icons');
export const ICON_FILES: Record<string, string> = {};
for (const { name, category } of meta) {
  for (const variant of ['outline', 'filled']) {
    const file = join(ICONS_DIR, category, variant === 'filled' ? `${name}-filled.svg` : `${name}.svg`);
    // Not every icon has a filled version.
    if (existsSync(file)) ICON_FILES[`${name}-${variant}`] = file;
  }
}

export const ICON_TOTAL = Object.keys(ICON_FILES).length;
