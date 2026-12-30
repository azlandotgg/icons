import { copyFile, mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { flattenFilled } from './lib/flatten.ts';
import { checkStructure, ROOT_DIR, readIconsMeta, readSourceIcons } from './lib/icons.ts';
import { IconError, type IconNode, type ParsedIcon, parseIcon } from './lib/parse.ts';
import type { Target } from './lib/target.ts';
import { react } from './targets/react.ts';
import { vue } from './targets/vue.ts';

const targets: Target[] = [react, vue];

/** A shipped filled icon is only fill: no masks, nothing stroked. */
const isPureFill = (nodes: IconNode[]): boolean =>
  nodes.every(([tag, attrs, children]) => tag !== 'mask' && attrs.stroke === 'none' && isPureFill(children ?? []));

const { icons, problems } = await readSourceIcons();
const meta = await readIconsMeta();
problems.push(...checkStructure(icons, meta));

const parsed: ParsedIcon[] = [];
for (const icon of icons) {
  const iconMeta = meta.find((m) => m.name === icon.name);
  if (!iconMeta) continue;
  try {
    // Anything drawn with a filled root (filled icons, and always-filled ones like carets) ships as pure fill
    // shapes (see lib/flatten.ts); outline icons pass through. The sources in icons/ stay editable.
    const source = await flattenFilled(icon.source);
    const shipped = await parseIcon({ ...icon, source }, iconMeta);
    if (shipped.fill === 'currentColor' && !isPureFill(shipped.nodes))
      problems.push(`${icon.file}: did not flatten to pure fill`);
    parsed.push(shipped);
  } catch (error) {
    if (!(error instanceof IconError)) throw error;
    problems.push(`${icon.file}: ${error.message}`);
  }
}

if (problems.length > 0) {
  console.error(`generate: ${problems.length} problem(s) in icons/\n  ${problems.join('\n  ')}`);
  process.exit(1);
}

for (const target of targets) {
  const dir = join(ROOT_DIR, target.outDir);
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });
  // Keep the shared path math private to the icons that use it in each standalone package.
  await copyFile(new URL('./lib/expand.ts', import.meta.url), join(dir, '_expand.ts'));
  const files = Object.entries(target.files(parsed));
  await Promise.all(files.map(([name, content]) => writeFile(join(dir, name), content)));
  console.log(`generate: ${target.name} ← ${parsed.length} SVGs (${new Set(parsed.map((i) => i.name)).size} icons)`);
}
