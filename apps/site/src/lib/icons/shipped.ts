import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

// Use the package flattener so copied SVGs match shipped icons.
export function shippedSvgs(files: string[]): Record<string, string> {
  if (files.length === 0) return {};
  const script = join(process.cwd(), '../../scripts/flatten.ts');
  return JSON.parse(
    execFileSync(process.execPath, [script, ...files], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }),
  );
}
