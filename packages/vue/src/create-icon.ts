import {
  type DefineSetupFnComponent,
  defineComponent,
  h,
  inject,
  type PropType,
  type SVGAttributes,
  useId,
  type VNode,
} from 'vue';
import { ICON_DEFAULTS } from './provider';

export type IconNode = readonly [tag: string, attrs: Readonly<Record<string, string>>, children?: readonly IconNode[]];

/** The icon's own props, plus every SVG attribute and event (`class`, `id`, `@click`…), which fall through to `<svg>`. */
export interface AzlanIconProps extends SVGAttributes {
  /** Width and height. CSS width/height (e.g. Tailwind `size-6`) wins over this. @default 20 */
  size?: number | string;
  /** Outline icons only; filled icons keep their drawn 1.5. @default 1.5 */
  strokeWidth?: number | string;
  /** Keep the outline stroke width in screen pixels, whatever the size. @default false */
  absoluteStrokeWidth?: boolean;
  /** Icon color. Defaults to the inherited text color (`currentColor`). */
  color?: string;
  /** Color of modifiers. Sets `--azlan-icons-accent`; defaults to the icon color. */
  accentColor?: string;
  /** Opacity of the parts of a level icon that are off, like weak Wi-Fi arcs. Sets `--azlan-icons-dim-opacity`. @default 0.35 */
  dimOpacity?: number | string;
  /** Accessible name. Without a title (or aria-label) the icon is hidden from assistive tech. */
  title?: string;
}

export type AzlanIcon = DefineSetupFnComponent<AzlanIconProps>;

const VIEWBOX_SIZE = 20;
const DRAWN_STROKE = 1.5;

type Expand = (path: string, stroke: number) => string;

interface RenderContext {
  stroke: number;
  expand?: Expand;
  maskId: string;
  /** Stroke plus a 1px gap on each side. */
  gapStrokeWidth: number;
}

function renderNodes(nodes: readonly IconNode[], ctx: RenderContext): VNode[] {
  return nodes.map(([tag, attrs, children]) => {
    const props: Record<string, unknown> = { ...attrs };
    if (typeof attrs.expand === 'string' && ctx.expand) {
      if (ctx.stroke !== DRAWN_STROKE) props.d = ctx.expand(attrs.expand, ctx.stroke);
      delete props.expand;
    }
    if (tag === 'mask') props.id = ctx.maskId;
    if (attrs.mask !== undefined) props.mask = `url(#${ctx.maskId})`;
    if (attrs['stroke-width'] === 'gap') props['stroke-width'] = ctx.gapStrokeWidth;
    return h(tag, props, children ? renderNodes(children, ctx) : undefined);
  });
}

/** @internal Used by the generated icon files. */
export function createIcon(
  name: string,
  fill: 'none' | 'currentColor',
  nodes: readonly IconNode[],
  expand?: Expand,
): AzlanIcon {
  return defineComponent(
    (props: AzlanIconProps, { attrs, slots }) => {
      // Created once per instance, and the same on server and client, so SSR hydrates cleanly.
      const maskId = `azlan-icons-${useId().replace(/[^\w-]/g, '')}`;
      const defaults = inject(ICON_DEFAULTS, null);

      return () => {
        // An icon's own prop wins, then the nearest provider (or plugin), then the library default.
        const d = defaults?.value ?? {};
        const size = props.size ?? d.size ?? 20;
        const absolute = props.absoluteStrokeWidth ?? d.absoluteStrokeWidth ?? false;
        const color = props.color ?? d.color;
        const accentColor = props.accentColor ?? d.accentColor;
        const dimOpacity = props.dimOpacity ?? d.dimOpacity;
        const style = {
          ...(color !== undefined && { color }),
          ...(accentColor !== undefined && { '--azlan-icons-accent': accentColor }),
          ...(dimOpacity !== undefined && { '--azlan-icons-dim-opacity': dimOpacity }),
        };
        const px = Number(size);
        // Filled icons are solid shapes: like Heroicons and Tabler, they keep their drawn weight whatever the stroke props say.
        const solid = fill === 'currentColor';
        const scale = !solid && absolute && px > 0 ? VIEWBOX_SIZE / px : 1;
        const stroke = solid ? DRAWN_STROKE : Number(props.strokeWidth ?? d.strokeWidth ?? DRAWN_STROKE) * scale;
        const labelled = Boolean(props.title || attrs['aria-label'] || attrs['aria-labelledby']);

        // class, style and any other attribute fall through to <svg>; Vue merges a passed style after this one.
        return h(
          'svg',
          {
            xmlns: 'http://www.w3.org/2000/svg',
            // Attributes, not inline style, so CSS width/height (e.g. Tailwind size-6) wins.
            width: size,
            height: size,
            viewBox: `0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`,
            fill,
            stroke: 'currentColor',
            'stroke-width': stroke,
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round',
            ...(labelled ? { role: 'img' } : { 'aria-hidden': 'true' }),
            // Via CSS color so strokes, fills and the accent fallback all follow it, plus the two variables when set.
            // Left out entirely when nothing is set, so no empty style attribute is rendered.
            ...(Object.keys(style).length > 0 && { style }),
          },
          [
            ...(props.title ? [h('title', props.title)] : []),
            ...renderNodes(nodes, { maskId, stroke, expand, gapStrokeWidth: stroke + 2 * scale }),
            ...(slots.default?.() ?? []),
          ],
        );
      };
    },
    {
      name,
      props: {
        // Defaults live in the render function, so an unset prop can fall back to a provider.
        size: { type: [Number, String] as PropType<number | string>, default: undefined },
        strokeWidth: { type: [Number, String] as PropType<number | string>, default: undefined },
        absoluteStrokeWidth: { type: Boolean, default: undefined },
        color: { type: String, default: undefined },
        accentColor: { type: String, default: undefined },
        dimOpacity: { type: [Number, String] as PropType<number | string>, default: undefined },
        title: String,
      },
    },
  );
}
