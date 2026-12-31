import { existsSync } from 'node:fs';
import { join } from 'node:path';
import meta from '@icons/icons.json';

const ICONS_DIR = join(process.cwd(), '../../icons');
export const ICON_FILES: Record<string, string> = {};
for (const { name, category } of meta) {
  for (const variant of ['outline', 'filled']) {
    const file = join(ICONS_DIR, category, variant === 'filled' ? `${name}-filled.svg` : `${name}.svg`);
    if (existsSync(file)) ICON_FILES[`${name}-${variant}`] = file;
  }
}

export const ICON_TOTAL = Object.keys(ICON_FILES).length;
