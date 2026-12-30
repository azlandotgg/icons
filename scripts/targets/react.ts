import { toCamelCase } from '../lib/icons.ts';
import type { Attrs, IconNode, ParsedIcon } from '../lib/parse.ts';
import { fileName, iconModule, indexFile, type Target } from '../lib/target.ts';

function toProps(attrs: Attrs): Record<string, unknown> {
  const props: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(attrs)) {
    props[toCamelCase(key)] = key === 'style' ? parseStyle(value) : value;
  }
  return props;
}

function parseStyle(style: string): Record<string, string> {
  return Object.fromEntries(
    style
      .split(';')
      .filter((decl) => decl.trim())
      .map((decl) => {
        const i = decl.indexOf(':');
        return [toCamelCase(decl.slice(0, i).trim()), decl.slice(i + 1).trim()];
      }),
  );
}

function toNodes(nodes: IconNode[]): unknown[] {
  return nodes.map(([tag, attrs, children]) =>
    children ? [tag, toProps(attrs), toNodes(children)] : [tag, toProps(attrs)],
  );
}

function iconFile(icon: ParsedIcon): string {
  return iconModule(icon, toNodes(icon.nodes));
}

export const react: Target = {
  name: 'react',
  outDir: 'packages/react/src/icons',
  files: (icons) => ({
    ...Object.fromEntries(icons.map((icon) => [`${fileName(icon)}.ts`, iconFile(icon)])),
    'index.ts': indexFile(icons),
  }),
};
