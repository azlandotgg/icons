import { execFileSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ICONS_DIR, type IconMeta, readIconsMeta } from './lib/icons.ts';

const names = process.argv.slice(2);
if (names.length === 0) {
  console.error('Usage: pnpm icon:touch <icon-name> [...]');
  process.exit(1);
}

const meta = (await readIconsMeta()) as (Omit<IconMeta, 'createdAt' | 'updatedAt'> &
  Partial<Pick<IconMeta, 'createdAt' | 'updatedAt'>>)[];
const now = new Date().toISOString();

let failed = false;
for (const name of names) {
  const entry = meta.find((m) => m.name === name);
  if (!entry) {
    console.error(`"${name}" is not in icons.json. Add its name, category and keywords first.`);
    failed = true;
    continue;
  }
  // A new entry has no dates yet; an existing one only moves its updatedAt.
  entry.createdAt ??= now;
  entry.updatedAt = now;
  console.log(`${name}: updatedAt ${now}`);
}

if (failed) process.exit(1);

const file = join(ICONS_DIR, 'icons.json');
await writeFile(file, `${JSON.stringify(meta, null, 2)}\n`);
execFileSync('pnpm', ['exec', 'biome', 'format', '--write', file], { stdio: 'ignore' });
