// Prints the shipped form of each SVG file given, as JSON keyed by path: filled icons flattened, others as they are.
// The site calls it so its previews and copy buttons show exactly what the packages ship.
import { readFile } from 'node:fs/promises';
import { flattenFilled } from './lib/flatten.ts';

const out: Record<string, string> = {};
for (const file of process.argv.slice(2)) out[file] = await flattenFilled((await readFile(file, 'utf8')).trim());
process.stdout.write(JSON.stringify(out));
