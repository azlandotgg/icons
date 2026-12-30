import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ROOT_DIR } from './lib/icons.ts';

// Every public package ships the same icons, so they all share one version.
const PACKAGES_DIR = join(ROOT_DIR, 'packages');
const VERSION_RE = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;

const check = process.argv[2] === '--check';
const version = check ? process.argv[3] : process.argv[2];
if (!version || !VERSION_RE.test(version)) {
  console.error('Usage: pnpm release:version <x.y.z>\n       node scripts/set-version.ts --check <x.y.z>');
  process.exit(1);
}

const files: string[] = [];
for (const entry of await readdir(PACKAGES_DIR, { withFileTypes: true })) {
  const file = join(PACKAGES_DIR, entry.name, 'package.json');
  if (!entry.isDirectory() || !existsSync(file)) continue;
  if (!JSON.parse(await readFile(file, 'utf8')).private) files.push(file);
}
let failed = false;

for (const file of files) {
  const pkg = JSON.parse(await readFile(file, 'utf8'));
  if (check) {
    if (pkg.version !== version) {
      console.error(`${pkg.name} is ${pkg.version}, expected ${version}`);
      failed = true;
    }
    continue;
  }
  pkg.version = version;
  await writeFile(file, `${JSON.stringify(pkg, null, 2)}\n`);
  console.log(`${pkg.name}: ${version}`);
}

if (failed) process.exit(1);
if (!check) execFileSync('pnpm', ['exec', 'biome', 'format', '--write', ...files], { stdio: 'ignore' });
