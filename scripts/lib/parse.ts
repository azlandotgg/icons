import { type INode, parse } from 'svgson';
import { expandPolygon } from './expand.ts';
import type { IconMeta, SourceIcon } from './icons.ts';

/** Placeholder id of the icon's single <mask>. Targets must replace it with a unique id per instance. */
export const MASK_ID = 'mask';
/** Placeholder stroke width of mask cuts. Targets must resolve it to strokeWidth + 2. */
export const GAP_STROKE = 'gap';

const SOURCE_STROKE = '1.5';
const SOURCE_GAP_STROKE = '3.5';

export type Attrs = Record<string, string>;
export type IconNode = [tag: string, attrs: Attrs, children?: IconNode[]];

/**
 * Framework-agnostic icon. Root <svg> attributes are the same for every icon,
 * so only `fill` is kept: `none` for outline, `currentColor` for filled.
 */
export interface ParsedIcon extends SourceIcon {
  category: string;
  keywords: string[];
  fill: 'none' | 'currentColor';
  nodes: IconNode[];
}

export class IconError extends Error {}

export async function parseIcon(icon: SourceIcon, meta: IconMeta): Promise<ParsedIcon> {
  const svg = await parse(icon.source);
  if (svg.name !== 'svg') throw new IconError('root element is not <svg>');
  const fill = svg.attributes.fill;
  if (fill !== 'none' && fill !== 'currentColor') throw new IconError('root fill must be "none" or "currentColor"');

  const masks = findAll(svg, (n) => n.name === 'mask');
  if (masks.length > 1) throw new IconError('more than one <mask>');
  const sourceMaskId = masks[0]?.attributes.id;
  if (masks.length === 1 && !sourceMaskId) throw new IconError('<mask> has no id');

  const convert = (node: INode, inMask: boolean): IconNode => {
    const attrs: Attrs = {};
    for (const [key, value] of Object.entries(node.attributes)) {
      if (key === 'data-expand') {
        if (
          node.name !== 'path' ||
          !/^M-?[\d.]+ -?[\d.]+(?:L-?[\d.]+ -?[\d.]+){2,}[Zz]$/.test(value) ||
          node.attributes.stroke !== 'none' ||
          expandPolygon(value, 1.5) !== node.attributes.d
        )
          throw new IconError('data-expand must match a stroke-free path expanded at 1.5');
        attrs.expand = value;
      } else if (key === 'id') {
        if (node.name !== 'mask') throw new IconError(`unexpected id="${value}" on <${node.name}>`);
        attrs.id = MASK_ID;
      } else if (key === 'mask') {
        if (value !== `url(#${sourceMaskId})`) throw new IconError(`mask="${value}" does not point to the icon's mask`);
        attrs.mask = `url(#${MASK_ID})`;
      } else if (key === 'stroke-width') {
        // Explicit 1.5 is dropped so it inherits the root (and the strokeWidth prop).
        if (inMask && value === SOURCE_GAP_STROKE) attrs[key] = GAP_STROKE;
        else if (value !== SOURCE_STROKE) throw new IconError(`stroke-width="${value}" is not allowed here`);
      } else {
        attrs[key] = value;
      }
    }
    const children = elements(node).map((c) => convert(c, inMask || node.name === 'mask'));
    return children.length > 0 ? [node.name, attrs, children] : [node.name, attrs];
  };

  const nodes = elements(svg).map((c) => convert(c, false));
  if (nodes.length === 0) throw new IconError('icon is empty');
  return { ...icon, category: meta.category, keywords: meta.keywords, fill, nodes };
}

const elements = (node: INode): INode[] => node.children.filter((c) => c.type === 'element');

function findAll(node: INode, test: (n: INode) => boolean): INode[] {
  return [...(test(node) ? [node] : []), ...node.children.flatMap((c) => findAll(c, test))];
}
