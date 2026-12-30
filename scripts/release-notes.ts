import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ICONS_DIR, type IconMeta, ROOT_DIR } from './lib/icons.ts';

// Usage: node scripts/release-notes.ts [version] [--since <git ref>]
// `since` defaults to the latest version tag. Every TODO in the draft has to be filled in by hand.

const git = (...args: string[]) => execFileSync('git', args, { cwd: ROOT_DIR, encoding: 'utf8' }).trim();

const args = process.argv.slice(2);
const sinceAt = args.indexOf('--since');
const since = sinceAt >= 0 ? args[sinceAt + 1] : undefined;
if (sinceAt >= 0 && !since) {
  console.error('--since needs a git ref');
  process.exit(1);
}
const version = args.find((arg, i) => !arg.startsWith('--') && (sinceAt < 0 || i !== sinceAt + 1));

// A stable release compares against the last stable tag, so release candidates are skipped.
const previous =
  since ??
  git('-c', 'versionsort.suffix=-', 'tag', '--list', 'v*', '--sort=-v:refname')
    .split('\n')
    .find((tag) => tag && tag !== `v${version}` && (version?.includes('-') || !tag.includes('-')));

const current = JSON.parse(await readFile(join(ICONS_DIR, 'icons.json'), 'utf8')) as IconMeta[];
const before = previous ? (JSON.parse(git('show', `${previous}:icons/icons.json`)) as IconMeta[]) : [];
const oldNames = new Set(before.map((icon) => icon.name));
const newNames = new Set(current.map((icon) => icon.name));

const added = current.filter((icon) => !oldNames.has(icon.name));
const removed = before.filter((icon) => !newNames.has(icon.name));

const changed = new Set<string>();
const filledAdded = new Set<string>();
const filledRemoved = new Set<string>();

if (previous) {
  const SVG_RE = /^icons\/[^/]+\/(.+?)(-filled)?\.svg$/;
  for (const line of git('diff', '-M', '--name-status', previous, '--', 'icons').split('\n').filter(Boolean)) {
    const [status, ...paths] = line.split('\t');
    const match = SVG_RE.exec(paths[paths.length - 1] ?? '');
    if (!match) continue;
    const [, name, filled] = match as unknown as [string, string, string | undefined];
    const variant = filled ? 'filled' : 'outline';
    if (!oldNames.has(name) || !newNames.has(name)) continue;
    if (status === 'M' || (status?.startsWith('R') && status !== 'R100')) changed.add(name);
    else if (variant === 'filled' && status === 'A') filledAdded.add(name);
    else if (variant === 'filled' && status === 'D') filledRemoved.add(name);
  }
}

const packagesChanged = previous ? git('diff', '--name-only', previous, '--', 'packages/*/src').length > 0 : false;

// Every drawing counts: an icon with an outline and a filled version is two icons.
const drawingsOf = (icon: IconMeta) => (existsSync(join(ICONS_DIR, icon.category, `${icon.name}-filled.svg`)) ? 2 : 1);
const countDrawings = (icons: IconMeta[]) => icons.reduce((sum, icon) => sum + drawingsOf(icon), 0);

const code = (names: Iterable<string>) => [...names].sort().map((name) => `\`${name}\``);
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

const out: string[] = [];

out.push(
  !previous
    ? `${plural(countDrawings(current), 'icon')}.`
    : added.length > 0
      ? `${plural(countDrawings(added) + filledAdded.size, 'new icon')}. TODO: add the redrawn and fixed counts.`
      : 'TODO: headline.',
  '',
);

if (added.length > 0 || filledAdded.size > 0) {
  out.push('### Added', '');
  const byCategory: Record<string, string[]> = {};
  for (const icon of added) byCategory[icon.category] = [...(byCategory[icon.category] ?? []), icon.name];
  for (const category of Object.keys(byCategory).sort()) {
    out.push(`- **${category}**: ${code(byCategory[category] ?? []).join(', ')}`);
  }
  for (const name of code(filledAdded)) out.push(`- ${name} now has a filled version.`);
  out.push('');
}

if (changed.size > 0) {
  out.push('### Changed', '');
  for (const name of code(changed))
    out.push(`- ${name}: TODO say what is different. Move it to Fixed if it is a bug fix.`);
  out.push('');
}

if (removed.length > 0 || filledRemoved.size > 0) {
  out.push('### Breaking', '');
  for (const name of code(removed.map((icon) => icon.name))) {
    out.push(`- ${name} is removed. TODO say what to use instead. If it was renamed, say so.`);
  }
  for (const name of code(filledRemoved))
    out.push(`- ${name} no longer has a filled version. TODO say what to use instead.`);
  out.push('');
}

if (packagesChanged) {
  out.push('### Packages', '', '- TODO describe the React and Vue changes, or delete this section.', '');
}

console.log(out.join('\n').trimEnd());
