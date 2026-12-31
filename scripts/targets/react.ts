import { toCamelCase } from '../lib/icons.ts';
import type { Attrs, IconNode } from '../lib/parse.ts';
import { createTarget } from '../lib/target.ts';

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

export const react = createTarget('react', toNodes);
