import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

/**
 * The shipped form of each SVG file, keyed by path: filled icons flattened to pure fill shapes, as the packages ship
 * them. Runs the repo's own build script, so previews and copied code never drift from the packages.
 */
export function shippedSvgs(files: string[]): Record<string, string> {
  if (files.length === 0) return {};
  const script = join(process.cwd(), '../../scripts/flatten.ts');
  return JSON.parse(
    execFileSync(process.execPath, [script, ...files], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }),
  );
}
