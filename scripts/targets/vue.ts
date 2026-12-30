import type { ParsedIcon } from '../lib/parse.ts';
import { fileName, iconModule, indexFile, type Target } from '../lib/target.ts';

// Vue passes SVG attributes through as written, so the parsed nodes are used as is: kebab-case names, string styles.
function iconFile(icon: ParsedIcon): string {
  return iconModule(icon, icon.nodes);
}

export const vue: Target = {
  name: 'vue',
  outDir: 'packages/vue/src/icons',
  files: (icons) => ({
    ...Object.fromEntries(icons.map((icon) => [`${fileName(icon)}.ts`, iconFile(icon)])),
    'index.ts': indexFile(icons),
  }),
};
